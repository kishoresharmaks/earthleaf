import mongoose from 'mongoose';
import dns from 'dns';

// Configure DNS defaults for Node.js on Windows
try {
  if (dns.setDefaultResultOrder) {
    dns.setDefaultResultOrder('ipv4first');
  }
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (err) {
  // Ignore DNS config errors
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/Earth Leaf';

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

/**
 * Resolves mongodb+srv:// URIs using DNS-over-HTTPS (DoH) if Windows local DNS blocks SRV queries.
 */
async function resolveMongoUri(uri: string): Promise<string> {
  if (!uri.startsWith('mongodb+srv://')) {
    return uri;
  }

  const match = uri.match(/^mongodb\+srv:\/\/([^:]+):([^@]+)@([^\/]+)\/?([^?]*)\??(.*)$/);
  if (!match) return uri;

  const [, username, password, hostname, dbName, queryParams] = match;

  // 1. Try standard Node DNS SRV lookup first
  try {
    const srvRecords = await dns.promises.resolveSrv(`_mongodb._tcp.${hostname}`);
    if (srvRecords && srvRecords.length > 0) {
      return uri;
    }
  } catch (dnsErr: any) {
    console.log(`Standard DNS SRV lookup failed (${dnsErr.code || dnsErr.message}). Using HTTPS DNS resolver...`);
  }

  // 2. Fallback to DoH (Google Public DNS over HTTPS)
  try {
    const dohUrl = `https://dns.google/resolve?name=_mongodb._tcp.${hostname}&type=SRV`;
    const res = await fetch(dohUrl);
    const json = await res.json();

    if (json && json.Answer && json.Answer.length > 0) {
      const targetHosts = json.Answer.map((record: any) => {
        const parts = record.data.trim().split(/\s+/);
        const port = parts[2] || '27017';
        const targetHost = parts[3] ? parts[3].replace(/\.$/, '') : '';
        return `${targetHost}:${port}`;
      }).filter((h: string) => h.includes('.mongodb.net'));

      if (targetHosts.length > 0) {
        const searchParams = new URLSearchParams(queryParams || 'retryWrites=true&w=majority');
        if (!searchParams.has('ssl')) searchParams.set('ssl', 'true');
        if (!searchParams.has('authSource')) searchParams.set('authSource', 'admin');

        const unescapedUser = decodeURIComponent(username);
        const unescapedPass = decodeURIComponent(password);
        const directUri = `mongodb://${encodeURIComponent(unescapedUser)}:${encodeURIComponent(unescapedPass)}@${targetHosts.join(',')}/${dbName}?${searchParams.toString()}`;
        console.log('Successfully resolved direct MongoDB Atlas cluster endpoints via DoH!');
        return directUri;
      }
    }
  } catch (dohErr: any) {
    console.error('HTTPS DNS resolution error:', dohErr.message);
  }

  return uri;
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  uri: string | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongooseCache || { conn: null, promise: null, uri: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

async function connectToDatabase() {
  // If connection URI changed, reset the cached connection
  if (cached.uri && cached.uri !== MONGODB_URI) {
    console.log(`[DB] MONGODB_URI changed. Disconnecting from previous DB...`);
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    cached.conn = null;
    cached.promise = null;
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
    };

    cached.promise = (async () => {
      // Safely disconnect any pending or failed connection state first
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }

      console.log(`[DB] Connecting to MONGODB_URI...`);
      const targetUri = await resolveMongoUri(MONGODB_URI);

      try {
        const conn = await mongoose.connect(targetUri, opts);
        console.log('Connected to MongoDB Atlas successfully!');
        cached.uri = MONGODB_URI;
        return conn;
      } catch (atlasErr: any) {
        console.error('MongoDB Atlas connection error:', atlasErr.message);

        // Clean disconnect before fallback
        if (mongoose.connection.readyState !== 0) {
          await mongoose.disconnect();
        }

        // Fallback connection to local MongoDB if Atlas connection fails (development only)
        if (process.env.NODE_ENV !== 'production' && MONGODB_URI !== 'mongodb://127.0.0.1:27017/Earth Leaf') {
          console.log('[DB Dev Fallback] Attempting fallback connection to local MongoDB (mongodb://127.0.0.1:27017/Earth Leaf)...');
          try {
            const localConn = await mongoose.connect('mongodb://127.0.0.1:27017/Earth Leaf', opts);
            console.log('[DB Dev Fallback] Connected to local MongoDB fallback successfully!');
            cached.uri = MONGODB_URI;
            return localConn;
          } catch (localErr: any) {
            console.error('Local MongoDB fallback failed:', localErr.message);
            throw atlasErr;
          }
        }
        throw atlasErr;
      }
    })();
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default connectToDatabase;
