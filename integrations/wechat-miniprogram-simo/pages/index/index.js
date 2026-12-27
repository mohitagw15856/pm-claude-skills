var C = require('../../utils/checks.js');
var KINDS = ['contract', 'invoice', 'payslip', 'lease', 'bill', 'minutes'];
Page({
  data: { kindNames: ['合同金额', '发票', '工资单', '租约', '账单', '会议纪要'], kindIndex: 0, text: '', head: '', findings: [] },
  onKind: function (e) { this.setData({ kindIndex: Number(e.detail.value) }); },
  onText: function (e) { this.data.text = e.detail.value; },
  onCheck: function () {
    var kind = KINDS[this.data.kindIndex], text = this.data.text, f;
    if (kind === 'contract') f = C.checkAmounts(text).filter(function (r) { return r.status === 'mismatch'; }).map(function (r) { return { line: r.line, message: '数字是 ' + r.digits + '，大写是 ' + r.capital + '。' }; });
    else if (kind === 'minutes') f = C.minutesCheck(text).findings;
    else f = C.paperCheck(kind, text).findings;
    this.setData({ findings: f, head: f.length ? '有 ' + f.length + ' 处要看一下' : '没有发现问题（只查了算术和日期）' });
  }
});
