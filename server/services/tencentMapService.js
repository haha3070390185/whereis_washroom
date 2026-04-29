const axios = require('axios')

const TENCENT_MAP_KEY = process.env.TENCENT_MAP_KEY
const TENCENT_MAP_BASE_URL = 'https://apis.map.qq.com/ws'

if (!TENCENT_MAP_KEY) {
  console.warn('警告: 未配置腾讯地图密钥 (TENCENT_MAP_KEY)')
}

async function reverseGeocoder(location) {
  try {
    const response = await axios.get(`${TENCENT_MAP_BASE_URL}/geocoder/v1/`, {
      params: {
        key: TENCENT_MAP_KEY,
        location: location
      }
    })

    if (response.data.status === 0) {
      const result = response.data.result
      return {
        address: result.address,
        formatted_addresses: result.formatted_addresses,
        address_component: result.address_component,
        location: result.location
      }
    } else {
      throw new Error(`腾讯地图API错误: ${response.data.message}`)
    }
  } catch (error) {
    console.error('逆地理编码请求失败:', error.message)
    throw error
  }
}

async function searchNearbyWashrooms(location, radius = 1000) {
  try {
    const response = await axios.get(`${TENCENT_MAP_BASE_URL}/place/v1/search/`, {
      params: {
        key: TENCENT_MAP_KEY,
        keyword: '公共厕所|卫生间|洗手间',
        boundary: `nearby(${location},${radius})`,
        orderby: '_distance',
        page_size: 20,
        page_index: 1
      }
    })

    if (response.data.status === 0) {
      const pois = response.data.data || []
      
      const washrooms = pois.map(poi => ({
        id: poi.id,
        title: poi.title,
        address: poi.address,
        location: {
          lat: poi.location.lat,
          lng: poi.location.lng
        },
        distance: poi._distance || 0,
        category: poi.category,
        tel: poi.tel || null
      }))

      return washrooms
    } else {
      throw new Error(`腾讯地图API错误: ${response.data.message}`)
    }
  } catch (error) {
    console.error('搜索附近厕所请求失败:', error.message)
    throw error
  }
}

async function getDirection(from, to, mode = 'walking') {
  try {
    let url = ''
    let params = {
      key: TENCENT_MAP_KEY,
      from: from,
      to: to
    }

    switch (mode) {
      case 'walking':
        url = `${TENCENT_MAP_BASE_URL}/direction/v1/walking/`
        break
      case 'driving':
        url = `${TENCENT_MAP_BASE_URL}/direction/v1/driving/`
        break
      case 'bicycling':
        url = `${TENCENT_MAP_BASE_URL}/direction/v1/bicycling/`
        break
      case 'transit':
        url = `${TENCENT_MAP_BASE_URL}/direction/v1/transit/`
        break
      default:
        url = `${TENCENT_MAP_BASE_URL}/direction/v1/walking/`
    }

    const response = await axios.get(url, { params })

    if (response.data.status === 0) {
      const result = response.data.result
      const routes = result.routes || []
      
      if (routes.length === 0) {
        throw new Error('未找到可用路线')
      }

      const bestRoute = routes[0]
      
      const polyline = []
      if (bestRoute.polyline && bestRoute.polyline.length > 0) {
        const coords = bestRoute.polyline.split(';')
        coords.forEach(coord => {
          const [lng, lat] = coord.split(',').map(Number)
          polyline.push({
            latitude: lat,
            longitude: lng
          })
        })
      }

      return {
        distance: formatDistance(bestRoute.distance),
        duration: formatDuration(bestRoute.duration),
        distanceValue: bestRoute.distance,
        durationValue: bestRoute.duration,
        polyline: polyline,
        mode: mode
      }
    } else {
      throw new Error(`腾讯地图API错误: ${response.data.message}`)
    }
  } catch (error) {
    console.error('路线规划请求失败:', error.message)
    throw error
  }
}

function formatDistance(meters) {
  if (meters >= 1000) {
    return (meters / 1000).toFixed(1) + '公里'
  }
  return meters + '米'
}

function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  
  if (hours > 0) {
    const remainingMinutes = minutes % 60
    return remainingMinutes > 0 ? `${hours}小时${remainingMinutes}分钟` : `${hours}小时`
  }
  
  return `${minutes}分钟`
}

module.exports = {
  reverseGeocoder,
  searchNearbyWashrooms,
  getDirection
}
