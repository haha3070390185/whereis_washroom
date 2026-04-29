const express = require('express')
const router = express.Router()
const tencentMapService = require('../services/tencentMapService')

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API 服务运行正常'
  })
})

router.get('/geocoder', async (req, res) => {
  try {
    const { location } = req.query
    
    if (!location) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数: location'
      })
    }

    const result = await tencentMapService.reverseGeocoder(location)
    
    res.json({
      success: true,
      data: result
    })
  } catch (error) {
    console.error('逆地理编码错误:', error)
    res.status(500).json({
      success: false,
      message: '逆地理编码失败'
    })
  }
})

router.get('/nearby-washrooms', async (req, res) => {
  try {
    const { latitude, longitude, radius } = req.query
    
    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数: latitude 或 longitude'
      })
    }

    const location = `${latitude},${longitude}`
    const searchRadius = radius || 1000
    const result = await tencentMapService.searchNearbyWashrooms(location, searchRadius)
    
    res.json({
      success: true,
      data: result
    })
  } catch (error) {
    console.error('搜索附近厕所错误:', error)
    res.status(500).json({
      success: false,
      message: '搜索附近厕所失败'
    })
  }
})

router.get('/direction', async (req, res) => {
  try {
    const { from, to, mode } = req.query
    
    if (!from || !to) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数: from 或 to'
      })
    }

    const travelMode = mode || 'walking'
    const result = await tencentMapService.getDirection(from, to, travelMode)
    
    res.json({
      success: true,
      data: result
    })
  } catch (error) {
    console.error('路线规划错误:', error)
    res.status(500).json({
      success: false,
      message: '路线规划失败'
    })
  }
})

module.exports = router
