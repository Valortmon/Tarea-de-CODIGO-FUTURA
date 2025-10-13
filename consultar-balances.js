import pkg from '@stellar/stellar-sdk';
const { Horizon } = pkg;

const server = new Horizon.Server('https://horizon-testnet.stellar.org');

const cuentas = [
  'GCWAKVZ46AYKSD5YZE4JB6EUNVYN6YZI3RP6QTVQOEUUKFOU4JGZ2RQP',
  'GAFPTUCB2K2EKHBRYJAFSX3WP77OJOJXSJFUQKFADBDERKLMBUTKDOBE',
  'GDCCD47BF5IHKYPE7AFFSZM7TZ6AAYXTPKGFMZWNQUV7YMPIIAATYNBZ',
  'GBLRDZIHKQFACZAC2CGXZ64ASM6CHBSM5YKXEBKOYAWWNJVDA5X2CQMY'
];

async function consultarBalances(publicKeys) {
  try {
    console.log('🚀 === MONITOR DE CUENTAS ===\n');

    for (const publicKey of publicKeys) {
      // Validar clave pública
      if (!publicKey || !publicKey.startsWith('G') || publicKey.length !== 56) {
        console.error(`❌ Cuenta: ${publicKey.substring(0, 5)}...${publicKey.slice(-3)}`);
        console.error('  Error: Clave pública inválida');
        console.log('');
        continue;
      }

      console.log(`🔍 Cuenta: ${publicKey.substring(0, 5)}...${publicKey.slice(-3)}`);

      try {
        const account = await server.loadAccount(publicKey);

        // Mostrar balance de XLM
        const xlmBalance = account.balances.find(b => b.asset_type === 'native')?.balance || '0';
        console.log(`  💰 Balance: ${parseFloat(xlmBalance).toFixed(2)} XLM`);

        // Mostrar trustlines
        console.log(`  🔗 Trustlines: ${account.subentry_count}`);

        // Mostrar sequence number
        console.log(`  🔢 Sequence: ${account.sequenceNumber()}`);
        console.log('');

      } catch (error) {
        console.error(`❌ Cuenta: ${publicKey.substring(0, 5)}...${publicKey.slice(-3)}`);
        if (error.response?.status === 404) {
          console.error('  Error: Cuenta no encontrada');
          console.error('  💡 Posibles causas:');
          console.error('     - La cuenta nunca fue creada/fondeada');
          console.error('     - Error de tipeo en la public key');
        } else {
          console.error(`  Error: ${error.message}`);
        }
        console.log('');
      }
    }

    console.log('🏁 Consulta de balances completada!');

  } catch (error) {
    console.error('❌ ERROR GENERAL:', error.message);
    throw error;
  }
}

consultarBalances(cuentas);
