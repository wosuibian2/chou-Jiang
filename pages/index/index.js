// pages/index/index.js
Page({
    data: {
        startNum: 1,
        endNum: 100,
        currentNumber: '?',
        isRunning: false,
        timer: null,
        history: [],
        isDedupe: true,
        speed: 50,
        hiddenTapCount: 0,
        hiddenTapTimer: null
    },

    onLoad: function() {
        const raw = wx.getStorageSync('lottery_history') || [];
        const history = raw.map(item => {
            if (typeof item === 'number') {
                return { number: item, time: '历史记录' };
            }
            return item;
        });
        this.setData({ history: history });
        const startNum = wx.getStorageSync('lottery_start');
        const endNum = wx.getStorageSync('lottery_end');
        if (startNum !== '' && endNum !== '') {
            this.setData({ startNum: startNum, endNum: endNum });
        }
        const isDedupe = wx.getStorageSync('lottery_dedupe');
        if (isDedupe !== '') {
            this.setData({ isDedupe: isDedupe });
        }
    },

    onShow: function() {
        const raw = wx.getStorageSync('lottery_history') || [];
        const history = raw.map(item => {
            if (typeof item === 'number') {
                return { number: item, time: '历史记录' };
            }
            return item;
        });
        this.setData({ history: history });
        const isDedupe = wx.getStorageSync('lottery_dedupe');
        if (isDedupe !== '') {
            this.setData({ isDedupe: isDedupe });
        }
    },

    formatTime: function() {
        const d = new Date();
        const pad = n => (n < 10 ? '0' + n : '' + n);
        return pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    },

    goToHistory: function() {
        wx.navigateTo({ url: '/pages/history/history' });
    },

    onInputStart: function(e) {
        const val = parseInt(e.detail.value) || 0;
        this.setData({ startNum: val });
        wx.setStorageSync('lottery_start', val);
    },

    onInputEnd: function(e) {
        const val = parseInt(e.detail.value) || 0;
        this.setData({ endNum: val });
        wx.setStorageSync('lottery_end', val);
    },

    getRandomNum: function(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    toggleDraw: function() {
        if (this.data.isRunning) {
            this.stopDraw();
        } else {
            this.startDraw();
        }
    },

    startDraw: function() {
        const { startNum, endNum } = this.data;
        if (startNum >= endNum) {
            wx.showToast({ title: '数字区间有误', icon: 'none' });
            return;
        }
        this.setData({ isRunning: true });
        const run = () => {
            const num = this.getRandomNum(startNum, endNum);
            this.setData({ currentNumber: num });
            this.data.timer = setTimeout(run, this.data.speed);
        };
        run();
    },

    stopDraw: function() {
        clearTimeout(this.data.timer);
        this.setData({ isRunning: false, timer: null });

        const { startNum, endNum, history, isDedupe } = this.data;
        const excludedSet = new Set(wx.getStorageSync('excluded_numbers') || []);
        let finalNum;

        if (isDedupe) {
            const usedSet = new Set(history.map(item => item.number));
            const remaining = [];
            for (let i = startNum; i <= endNum; i++) {
                if (!usedSet.has(i) && !excludedSet.has(i)) remaining.push(i);
            }
            if (remaining.length === 0) {
                wx.showToast({ title: '数字已用完，请清空记录', icon: 'none' });
                return;
            }
            finalNum = remaining[Math.floor(Math.random() * remaining.length)];
        } else {
            const remaining = [];
            for (let i = startNum; i <= endNum; i++) {
                if (!excludedSet.has(i)) remaining.push(i);
            }
            if (remaining.length === 0) {
                wx.showToast({ title: '无可用数字', icon: 'none' });
                return;
            }
            finalNum = remaining[Math.floor(Math.random() * remaining.length)];
        }

        const record = { number: finalNum, time: this.formatTime() };
        const newHistory = [record, ...history];
        wx.setStorageSync('lottery_history', newHistory);
        this.setData({ history: newHistory, currentNumber: finalNum });
        wx.vibrateShort();
        this.celebrate();
    },

    celebrate: function() {
        const query = wx.createSelectorQuery();
        query.select('#confetti')
            .fields({ node: true, size: true })
            .exec((res) => {
                if (!res || !res[0] || !res[0].node) return;

                const canvas = res[0].node;
                const ctx = canvas.getContext('2d');
                const dpr = wx.getWindowInfo().pixelRatio;
                const w = wx.getWindowInfo().windowWidth;
                const h = wx.getWindowInfo().windowHeight;

                canvas.width = w * dpr;
                canvas.height = h * dpr;
                ctx.scale(dpr, dpr);

                const colors = [
                    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
                    '#FFEAA7', '#DDA0DD', '#FF8C00', '#00CED1',
                    '#FF69B4', '#32CD32', '#FFD700', '#87CEEB'
                ];

                const particles = [];
                const cx = w / 2;
                const cy = h * 0.35;

                for (let i = 0; i < 200; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const speed = 3 + Math.random() * 12;
                    const size = 4 + Math.random() * 12;
                    const isNumber = Math.random() < 0.15;
                    particles.push({
                        x: cx + (Math.random() - 0.5) * 20,
                        y: cy + (Math.random() - 0.5) * 20,
                        vx: Math.cos(angle) * speed,
                        vy: Math.sin(angle) * speed - 4,
                        size: size,
                        color: colors[Math.floor(Math.random() * colors.length)],
                        alpha: 1,
                        rotation: Math.random() * 360,
                        rotSpeed: (Math.random() - 0.5) * 15,
                        gravity: 0.12 + Math.random() * 0.08,
                        drag: 0.98,
                        isRibbon: !isNumber && Math.random() < 0.5,
                        isNumber: isNumber,
                        numText: isNumber ? String(Math.floor(Math.random() * 100)) : '',
                        w: isNumber ? size : size * (0.3 + Math.random() * 0.7),
                        h: size
                    });
                }

                const animate = () => {
                    ctx.clearRect(0, 0, w, h);
                    let alive = false;
                    particles.forEach(p => {
                        p.vy += p.gravity;
                        p.vx *= p.drag;
                        p.vy *= p.drag;
                        p.x += p.vx;
                        p.y += p.vy;
                        p.rotation += p.rotSpeed;
                        p.alpha -= 0.008;
                        if (p.alpha <= 0) return;
                        alive = true;
                        ctx.save();
                        ctx.globalAlpha = p.alpha;
                        ctx.translate(p.x, p.y);
                        ctx.rotate(p.rotation * Math.PI / 180);
                        ctx.fillStyle = p.color;
                        if (p.isNumber) {
                            ctx.font = 'bold ' + p.size + 'px Arial';
                            ctx.textAlign = 'center';
                            ctx.textBaseline = 'middle';
                            ctx.fillText(p.numText, 0, 0);
                        } else if (p.isRibbon) {
                            ctx.fillRect(-p.w / 2, -1, p.w, p.h * 0.3);
                        } else {
                            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                        }
                        ctx.restore();
                    });
                    if (alive) {
                        canvas.requestAnimationFrame(animate);
                    } else {
                        ctx.clearRect(0, 0, w, h);
                    }
                };
                canvas.requestAnimationFrame(animate);
            });
    },

    onHiddenBtnTap: function() {
        clearTimeout(this.data.hiddenTapTimer);
        const count = this.data.hiddenTapCount + 1;
        if (count >= 3) {
            this.setData({ hiddenTapCount: 0, hiddenTapTimer: null });
            wx.navigateTo({ url: '/pages/secret/secret' });
        } else {
            const timer = setTimeout(() => {
                this.setData({ hiddenTapCount: 0, hiddenTapTimer: null });
            }, 1500);
            this.setData({ hiddenTapCount: count, hiddenTapTimer: timer });
        }
    }
})
