import mongoose from 'mongoose'
import 'dotenv/config'

const uri = process.env.MONGODB_URI
console.log('Connecting to:', uri ? uri.replace(/:([^:@]+)@/, ':****@') : 'NOT SET')

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
  console.log('✓ MongoDB connection successful')
  console.log('  State:', mongoose.connection.readyState)
  console.log('  Host:', mongoose.connection.host)
  console.log('  DB Name:', mongoose.connection.name)
  await mongoose.disconnect()
  console.log('✓ Disconnected cleanly')
} catch (err) {
  console.error('✗ MongoDB connection failed:', err.message)
  process.exit(1)
}
