import mysql from 'mysql2/promise'
import { config } from '../config.js'

// Um "pool" mantém algumas conexões abertas e reaproveita cada uma
export const db = mysql.createPool({ ...config.db, waitForConnections: true, connectionLimit: 10, dateStrings: true })
