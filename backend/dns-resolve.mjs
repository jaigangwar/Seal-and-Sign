import dns from 'dns';

// Use Google DNS
dns.setServers(['8.8.8.8', '8.8.4.4']);

// Now run the migration
import './src/db/migrate.ts';