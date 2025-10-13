import dotenv from 'dotenv';
dotenv.config();

import pkg from '@stellar/stellar-sdk';
const {
  Keypair,
  TransactionBuilder,
  Networks,
  Operation,
  Asset,
  BASE_FEE,
  Memo,
  Horizon,
} = pkg;

const server = new Horizon.Server('https://horizon-testnet.stellar.org');
const networkPassphrase = Networks.TESTNET;
const SECRET_KEY = process.env.SECRET_KEY;

const destinatarios = [
  { publicKey: "GCWAKVZ46AYKSD5YZE4JB6EUNVYN6YZI3RP6QTVQOEUUKFOU4JGZ2RQP", memo: "Pago-001" },
  { publicKey: "GAFPTUCB2K2EKHBRYJAFSX3WP77OJOJXSJFUQKFADBDERKLMBUTKDOBE", memo: "Pago-002" },
  { publicKey: "GDCCD47BF5IHKYPE7AFFSZM7TZ6AAYXTPKGFMZWNQUV7YMPIIAATYNBZ", memo: "Pago-003" }
];

async function enviarPagos() {
  try {
    // Validar SECRET_KEY
    if (!SECRET_KEY) {
      throw new Error('🔐 SECRET_KEY no encontrado en el archivo .env');
    }

    // Cargar la cuenta fuente
    let sourceAccount = await server.loadAccount(Keypair.fromSecret(SECRET_KEY).publicKey());

    // Verificar saldo suficiente (2 XLM x 3 + fees)
    const xlmBalance = sourceAccount.balances.find(b => b.asset_type === 'native')?.balance || '0';
    console.log(`💰 Balance actual: ${xlmBalance} XLM\n`);
    if (Number(xlmBalance) < 6 + 0.00003) {
      throw new Error('🚫 Saldo insuficiente para enviar 2 XLM a 3 cuentas.');
    }

    // Enviar pagos secuencialmente
    for (const { publicKey, memo } of destinatarios) {
      // Validar clave pública
      if (!publicKey || !publicKey.startsWith('G') || publicKey.length !== 56) {
        console.error(`❌ Clave pública inválida: ${publicKey}`);
        continue;
      }

      console.log(`🚀 Iniciando pago de 2 XLM a ${publicKey} con memo: ${memo}...\n`);

      // Construir transacción
      const transaction = new TransactionBuilder(sourceAccount, {
        fee: BASE_FEE,
        networkPassphrase: networkPassphrase,
      })
        .addOperation(Operation.payment({
          destination: publicKey,
          asset: Asset.native(),
          amount: '2',
        }))
        .addMemo(Memo.text(memo))
        .setTimeout(30)
        .build();

      // Firmar transacción
      transaction.sign(Keypair.fromSecret(SECRET_KEY));

      // Enviar transacción
      const result = await server.submitTransaction(transaction);
      console.log(`🎉 PAGO EXITOSO a ${publicKey}!`);
      console.log(`💸 Enviaste: 2 XLM`);
      console.log(`🔗 Hash de transacción: ${result.hash}`);
      console.log(`📝 Memo: ${memo}`);
      console.log('------------------------\n');

      // Actualizar cuenta fuente para la siguiente transacción
      sourceAccount = await server.loadAccount(Keypair.fromSecret(SECRET_KEY).publicKey());
    }

    console.log('🏁 ¡Todos los pagos se completaron exitosamente!');

  } catch (error) {
    if (error.response?.status === 400) {
      console.error('❌ Error en la transacción:', error.response.data.title);
      console.log('🔍 Detalles:', error.response.data.extras.result_codes);
    } else {
      console.error('❌ ERROR:', error.message);
    }
    throw error;
  }
}

enviarPagos();