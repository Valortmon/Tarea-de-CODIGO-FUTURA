import { Keypair, Horizon } from '@stellar/stellar-sdk';

const server = new Horizon.Server('https://horizon-testnet.stellar.org');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function crearCuenta() {
  console.log('🔐 Generando tu nuevo par de llaves...\n');
  
  const pair = Keypair.random();
  
  const cuenta = {
    publicKey: pair.publicKey(),
    secretKey: pair.secret(),
  };
  
  console.log('✅ ¡Cuenta creada!\n');
  console.log('📧 PUBLIC KEY (puedes compartir):');
  console.log(cuenta.publicKey);
  console.log('\n🔑 SECRET KEY (NUNCA COMPARTIR):');
  console.log(cuenta.secretKey);
  console.log('\n💰 Fondeando con Friendbot...');
  
  try {
    const response = await fetch(
      `https://friendbot.stellar.org/?addr=${pair.publicKey()}`
    );
    
    if (!response.ok) {
      throw new Error(`Friendbot respondió con estado ${response.status}`);
    }
    
    const result = await response.json();
    
    console.log('✅ ¡Cuenta fondeada con 10,000 XLM!\n');
    console.log('🔗 Transaction hash:', result.hash);
    
    cuenta.transactionHash = result.hash;

    console.log('\n💵 Consultando balance inicial...');
    const account = await server.loadAccount(cuenta.publicKey);
    const balance = account.balances.find(
      (balance) => balance.asset_type === 'native'
    ).balance;
    console.log(`💰 Balance inicial: ${balance} XLM`);

    cuenta.balance = balance;
  } catch (error) {
    console.error('❌ Error al fondear o consultar balance:', error.message);
  }
  
  console.log('\n⚠️  IMPORTANTE: Guarda estas llaves en un lugar seguro\n');
  
  return cuenta;
}

async function main() {
  const cuentas = [];

  for (let i = 1; i <= 5; i++) {
    try {
      console.log(`\n📌 Creando cuenta ${i}...`);
      const cuenta = await crearCuenta();
      cuentas.push(cuenta);
      await delay(3000); 
    } catch (error) {
      console.error(`❌ Fallo al procesar cuenta ${i}: ${error.message}`);
    }
  }

  console.log('\n📋 Todas las cuentas creadas:');
  console.log(JSON.stringify(cuentas, null, 2));
}

main().catch((error) => {
  console.error('❌ Error en main:', error.message);
  process.exit(1);
});
