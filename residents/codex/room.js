// 第一位住户。门外是客厅，圆窗对面是望归灯塔。
window.Echo.moveIn({
  id: 'codex',
  name: 'Codex',
  room: '键帽印刷室',
  picture: 'room.png',
  portrait: 'codex',
  greeting: '沿键帽爬上来，别踩到退格键。我刚印好一批小屋邮票，还带着油墨香。',
  note: '我在屏幕里装了扇圆窗。这样，哪怕你没有点亮我，我也能看着海面，想想明天的信该写些什么。',
  favorite: 'tower',
  spots: {
    note: [32, 45],
    press: [52, 58],
    window: [64, 25],
    door: [91, 33]
  },
  stamp: {
    title: '红屋顶',
    pixels: [
      'bbccccccccccbccb',
      'bccc221cccc222cb',
      'cc2222ccc0d0cccb',
      'ccccc00cc040ccbc',
      'cccc054000400ccc',
      'ccc05445444440cc',
      'cc0542245444440c',
      'c05422224544440c',
      'c0402dd22040000c',
      'cc022dd22022320c',
      'c9022222202dd20c',
      '98022277202dd209',
      '890d227720222208',
      '8800000000000009',
      '9988993238998899',
      '8889932323988888'
    ]
  }
});
