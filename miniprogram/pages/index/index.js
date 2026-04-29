const app = getApp()

Page({
  data: {
    userLocation: null,
    address: '',
    searchRadius: 1000,
    washroomList: [],
    searching: false,
    hasSearched: false
  },

  onLoad() {
    console.log('页面加载')
  },

  onShow() {
    console.log('页面显示')
  },

  getLocation() {
    const that = this
    wx.getSetting({
      success(res) {
        if (!res.authSetting['scope.userLocation']) {
          wx.authorize({
            scope: 'scope.userLocation',
            success() {
              that._doGetLocation()
            },
            fail() {
              wx.showModal({
                title: '提示',
                content: '需要您授权位置信息才能搜索附近厕所',
                confirmText: '去授权',
                success(res) {
                  if (res.confirm) {
                    wx.openSetting()
                  }
                }
              })
            }
          })
        } else {
          that._doGetLocation()
        }
      }
    })
  },

  _doGetLocation() {
    const that = this
    wx.showLoading({
      title: '获取位置中...',
      mask: true
    })

    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      success(res) {
        const location = {
          latitude: res.latitude,
          longitude: res.longitude
        }
        app.globalData.userLocation = location
        that.setData({
          userLocation: location
        })
        that._getAddress(location)
      },
      fail(err) {
        console.error('获取位置失败', err)
        wx.hideLoading()
        wx.showToast({
          title: '获取位置失败',
          icon: 'none'
        })
      }
    })
  },

  _getAddress(location) {
    const that = this
    const apiBaseUrl = app.globalData.apiBaseUrl

    wx.request({
      url: `${apiBaseUrl}/geocoder`,
      method: 'GET',
      data: {
        location: `${location.latitude},${location.longitude}`
      },
      success(res) {
        wx.hideLoading()
        if (res.data.success && res.data.data) {
          that.setData({
            address: res.data.data.address || '位置获取成功'
          })
        }
      },
      fail(err) {
        wx.hideLoading()
        console.error('获取地址失败', err)
      }
    })
  },

  searchNearbyWashrooms() {
    const that = this
    const { userLocation, searchRadius } = this.data

    if (!userLocation) {
      wx.showToast({
        title: '请先获取位置',
        icon: 'none'
      })
      return
    }

    this.setData({
      searching: true,
      hasSearched: true
    })

    const apiBaseUrl = app.globalData.apiBaseUrl

    wx.request({
      url: `${apiBaseUrl}/nearby-washrooms`,
      method: 'GET',
      data: {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        radius: searchRadius
      },
      success(res) {
        if (res.data.success && res.data.data) {
          const washrooms = res.data.data.map(item => ({
            ...item,
            distanceText: that._formatDistance(item.distance)
          }))
          that.setData({
            washroomList: washrooms
          })
        } else {
          that.setData({
            washroomList: []
          })
        }
      },
      fail(err) {
        console.error('搜索附近厕所失败', err)
        wx.showToast({
          title: '搜索失败，请稍后重试',
          icon: 'none'
        })
      },
      complete() {
        that.setData({
          searching: false
        })
      }
    })
  },

  _formatDistance(distance) {
    if (distance >= 1000) {
      return (distance / 1000).toFixed(1) + '公里'
    }
    return distance + '米'
  },

  selectWashroom(e) {
    const item = e.currentTarget.dataset.item
    const userLocation = this.data.userLocation

    if (!item) return

    wx.navigateTo({
      url: `/pages/map/map?toiletLat=${item.location.lat}&toiletLng=${item.location.lng}&toiletName=${encodeURIComponent(item.title)}&userLat=${userLocation.latitude}&userLng=${userLocation.longitude}`
    })
  }
})
