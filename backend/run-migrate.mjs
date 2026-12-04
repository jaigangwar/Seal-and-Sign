import dns from 'dns';
import { promisify } from 'util';

const lookup = promisify(dns.lookup).bind(dns);

dns.setServers(['8.8.8.8', '8.8.4.4']);

async function main() {
  try {
    const result = await lookup('ep-dry-credit-biboc5lc.c-5.ap-southeast-1.aws.neon.tech', { family: 4 });
    console.log('Resolved IP:', result.address);
    
    // Now run migration with the IP
    if (process.env.DIRECT_URL) {
      process.env.DIRECT_URL = process.env.DIRECT_URL.replace(
        'ep-dry-credit-biboc5lc.c-5.ap-southeast-1.aws.neon.tech',
        result.address
      );
    }
    if (process.env.DATABASE_URL) {
      process.env.DATABASE_URL = process.env.DATABASE_URL.replace(
        'ep-dry-credit-biboc5lc-pooler.c-5.ap-southeast-1.aws.neon.tech',
        result.address
      );
    }
    
    // Import and run migration
    await import('./src/db/migrate.ts');
  } catch (err) {
    console.error('Failed:', err);
    process.exit(1);
  }
}

main();