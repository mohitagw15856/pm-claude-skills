const router = require('../../utils/router.js');
const app = getApp();

// Browse by bundle: tap a bundle to open its skills. Nothing is fetched; the list
// comes from the same offline index the finder uses.
Page({
  data: { bundles: [], open: '' },
  onLoad() {
    this.all = router.bundles(app.globalData.index);
    this.setData({ bundles: this.all.map((b) => ({ p: b.p, china: b.china, count: b.count, skills: [] })) });
  },
  onToggle(e) {
    const p = e.currentTarget.dataset.p;
    const open = this.data.open === p ? '' : p;
    this.setData({
      open,
      bundles: this.all.map((b) => ({ p: b.p, china: b.china, count: b.count, skills: b.p === open ? b.skills : [] })),
    });
  },
  onShareAppMessage() { return { title: 'PM Skills：按技能包浏览', path: '/pages/bundles/bundles' }; },
});
