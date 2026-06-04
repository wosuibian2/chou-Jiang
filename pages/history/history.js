// pages/history/history.js
Page({
  data: {
    history: [],
    isDedupe: true
  },

  onLoad: function() {
    this.loadData();
  },

  onShow: function() {
    this.loadData();
  },

  loadData: function() {
    const raw = wx.getStorageSync('lottery_history') || [];
    const history = raw.map(item => {
      if (typeof item === 'number') {
        return { number: item, time: '历史记录' };
      }
      return item;
    });
    const isDedupe = wx.getStorageSync('lottery_dedupe');
    this.setData({
      history: history,
      isDedupe: isDedupe !== '' ? isDedupe : true
    });
  },

  onBack: function() {
    wx.navigateBack();
  },

  toggleDedupe: function(e) {
    const val = e.detail.value;
    this.setData({ isDedupe: val });
    wx.setStorageSync('lottery_dedupe', val);
  },

  clearHistory: function() {
    wx.showModal({
      title: '提示',
      content: '确定要清空所有记录吗？清空后数字将重新参与抽奖。',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('lottery_history');
          this.setData({ history: [] });
          wx.showToast({ title: '已清空', icon: 'success' });
        }
      }
    });
  }
})
