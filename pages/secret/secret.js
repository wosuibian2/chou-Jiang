// pages/secret/secret.js
Page({
  data: {
    excluded: [],
    showModal: false,
    inputs: [''],
    isManage: false,
    selectedSet: {},
    allSelected: false,
    selectedCount: 0
  },

  onLoad: function() {
    this.setData({ excluded: wx.getStorageSync('excluded_numbers') || [] });
  },

  updateSelectState: function() {
    const { excluded, selectedSet } = this.data;
    const selectedCount = Object.keys(selectedSet).length;
    const allSelected = excluded.length > 0 && excluded.every((_, i) => !!selectedSet[i]);
    this.setData({ allSelected: allSelected, selectedCount: selectedCount });
  },

  onBack: function() {
    wx.navigateBack();
  },

  // ---- 添加弹窗 ----
  onAdd: function() {
    this.setData({ showModal: true, inputs: [''] });
  },

  onModalMask: function() {},

  onCancel: function() {
    this.setData({ showModal: false, inputs: [''] });
  },

  onInputChange: function(e) {
    const idx = e.currentTarget.dataset.index;
    const val = e.detail.value;
    const inputs = this.data.inputs;
    inputs[idx] = val;

    if (idx === inputs.length - 1 && val !== '') {
      inputs.push('');
    }
    this.setData({ inputs: inputs });
  },

  onConfirm: function() {
    const nums = this.data.inputs
      .map(v => parseInt(v))
      .filter(n => !isNaN(n));
    if (nums.length === 0) {
      this.setData({ showModal: false, inputs: [''] });
      return;
    }
    const excluded = this.data.excluded.concat(nums);
    wx.setStorageSync('excluded_numbers', excluded);
    this.setData({ excluded: excluded, showModal: false, inputs: [''] });
  },

  // ---- 管理模式 ----
  onManage: function() {
    if (this.data.isManage) {
      this.setData({ isManage: false, selectedSet: {} });
    } else {
      this.setData({ isManage: true });
    }
    this.updateSelectState();
  },

  onSelectItem: function(e) {
    const idx = e.currentTarget.dataset.index;
    const selectedSet = this.data.selectedSet;
    if (selectedSet[idx]) {
      delete selectedSet[idx];
    } else {
      selectedSet[idx] = true;
    }
    this.setData({ selectedSet: selectedSet });
    this.updateSelectState();
  },

  onSelectAll: function() {
    if (this.data.allSelected) {
      this.setData({ selectedSet: {} });
    } else {
      const newSet = {};
      this.data.excluded.forEach((_, i) => { newSet[i] = true; });
      this.setData({ selectedSet: newSet });
    }
    this.updateSelectState();
  },

  onDelete: function() {
    if (this.data.selectedCount === 0) return;
    wx.showModal({
      title: '提示',
      content: '确定删除选中的 ' + this.data.selectedCount + ' 个数字？',
      success: (res) => {
        if (res.confirm) {
          const excluded = this.data.excluded.filter((_, i) => !this.data.selectedSet[i]);
          wx.setStorageSync('excluded_numbers', excluded);
          this.setData({ excluded: excluded, selectedSet: {}, isManage: false, allSelected: false, selectedCount: 0 });
        }
      }
    });
  }
})
