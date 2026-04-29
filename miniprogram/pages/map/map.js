const app = getApp()

Page({
  data: {
    userLat: null,
    userLng: null,
    toiletLat: null,
    toiletLng: null,
    toiletName: '',
    centerLat: null,
    centerLng: null,
    scale: 14,
    markers: [],
    polyline: [],
    routeData: null,
    loading: true
  },

  onLoad(options) {
    const { toiletLat, toiletLng, toiletName, userLat, userLng } = options
    
    this.setData({
      userLat: parseFloat(userLat),
      userLng: parseFloat(userLng),
      toiletLat: parseFloat(toiletLat),
      toiletLng: parseFloat(toiletLng),
      toiletName: decodeURIComponent(toiletName)
    })

    this._initMap()
    this._planRoute()
  },

  _initMap() {
    const { userLat, userLng, toiletLat, toiletLng } = this.data
    
    const centerLat = (userLat + toiletLat) / 2
    const centerLng = (userLng + toiletLng) / 2

    const markers = [
      {
        id: 0,
        latitude: userLat,
        longitude: userLng,
        iconPath: '/assets/icons/start.png',
        width: 40,
        height: 40,
        title: '我的位置'
      },
      {
        id: 1,
        latitude: toiletLat,
        longitude: toiletLng,
        iconPath: '/assets/icons/end.png',
        width: 40,
        height: 40,
        title: this.data.toiletName
      }
    ]

    this.setData({
      centerLat,
      centerLng,
      markers
    })
  },

  _planRoute() {
    const that = this
    const { userLat, userLng, toiletLat, toiletLng } = this.data
    const apiBaseUrl = app.globalData.apiBaseUrl

    wx.request({
      url: `${apiBaseUrl}/direction`,
      method: 'GET',
      data: {
        from: `${userLat},${userLng}`,
        to: `${toiletLat},${toiletLng}`,
        mode: 'walking'
      },
      success(res) {
        if (res.data.success && res.data.data) {
          const data = res.data.data
          
          const polyline = {
            points: data.polyline,
            color: '#1677FF',
            width: 6,
            arrowLine: true
          }

          that.setData({
            polyline: [polyline],
            routeData: {
              distance: data.distance,
              duration: data.duration
            },
            loading: false
          })
        } else {
          that.setData({
            loading: false
          })
          wx.showToast({
            title: '路线规划失败',
            icon: 'none'
          })
        }
      },
      fail(err) {
        console.error('路线规划失败', err)
        that.setData({
          loading: false
        })
        wx.showToast({
          title: '路线规划失败',
          icon: 'none'
        })
      }
    })
  },

  openMapNavigation() {
    const { toiletLat, toiletLng, toiletName } = this.data
    
    wx.openLocation({
      latitude: toiletLat,
      longitude: toiletLng,
      name: toiletName,
      address: '点击导航前往',
      scale: 18
    })
  }
})
