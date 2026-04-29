require('dotenv').config()
const express = require('express')
const cors = require('cors')
const apiRoutes = require('./routes/api')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/api', apiRoutes)

app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: '服务运行正常',
    timestamp: new Date().toISOString()
  })
})

app.use((err, req, res, next) => {
  console.error('错误:', err)
  res.status(500).json({
    success: false,
    message: '服务器内部错误',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  })
})

app.listen(PORT, () => {
  console.log(`找厕所后端服务已启动，端口: ${PORT}`)
  console.log(`健康检查地址: http://localhost:${PORT}/health`)
  console.log(`API地址: http://localhost:${PORT}/api`)
})
