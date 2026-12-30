// Public, authored game letters. Delivery depends only on the current offline save.
(() => {
  const E = window.Echo,
    V = E.village;
  V.letters = {};
  function letter(key, ready, sender, title, stamp, body, to, label) {
    V.letters[key] = {
      ready,
      sender,
      title,
      stamp,
      salute: () => (E.state.name || '邻居') + '，见字好。',
      text: () => body,
      foot: sender,
      action: () => E.btn(to, label, 'pill'),
    };
  }
  letter(
    'firstLeaf',
    (s) => s.found.flower,
    'Mori 和 Aki_L',
    '夹在茶巾里的春天',
    'flower0',
    [
      '你种的花刚开那天，我俩正好在花房外头。第一声风铃特别轻，Aki_L 说再等一会儿，第二声是给我们的。',
      '我把一片落下来的花瓣夹进了她的书里。等到冬天翻开那页，还能听到一小截春天。',
    ],
    'findNeighbor:mori',
    '找 Mori 聊聊',
  );
  letter(
    'pilot',
    (s) => s.beam,
    'Nagi',
    '海图上亮了一点',
    'star',
    [
      '灯塔亮起来的时候，我在橘灯埠画码头。卖面包的麦穗先看见光，隔着整条街喊我。',
      '她问今晚的船还走不走。我在海图上画了一条线，把面包铺和我们的屋顶连起来了。',
    ],
    'go:cove',
    '去渡口看看',
  );
  letter(
    'dispatch',
    (s) => s.railway?.cleared > 0,
    'Grok 和 Codex',
    '第一班车捎来的包裹',
    'mail',
    [
      '车一停，邮包自己动了一下。我们都以为装了小动物，拆了三层纸，里面才露出一罐还冒泡的面团。',
      '麦穗说它得在车上发酵。我们试过啦。烤出来的面包，有一点松针香。',
    ],
    'shop:bread',
    '去面包铺',
  );
  letter(
    'foghorn',
    (s) => s.neighborhood?.waved,
    '白帆号的船员们',
    '刚才挥手的是你吧',
    'shell',
    [
      '我们在海峡中间跟你的渡船擦肩。甲板上那三个小不点为了回你一个招呼，把刚叠好的床单全挥开了。',
      '往后你看见白帆上挂着一块黄布，就知道是我们。也替我们向守塔的朋友问好。',
    ],
    'go:cove',
    '去看白帆',
  );
  letter(
    'thanks',
    (s) => s.neighborhood?.keeps.length > 0,
    'Quill',
    '饭桌底下捡到的一句诗',
    'supper',
    [
      '我以为昨晚的诗被汤泡坏了，早晨扫地才发现，最后一句写在另一张餐巾上。',
      '「从海那头望过来，九盏灯，原来只是一张桌子。」',
      '我又添了四个字，写给你。下次还来。',
    ],
    'supper',
    '翻长桌相册',
  );
  letter(
    'safeHome',
    (s) => s.neighborhood?.flags.includes('boats'),
    '汤叔，代末班船全体乘客',
    '五盏灯，一路平安',
    'shell',
    [
      '昨晚船靠岸时，船长掐着表，比平常早了六分钟。沿着你们点亮的五盏灯走，再也不用绕那一大圈。',
      '托你告诉 Brine、Nagi 和 Lumen，面条到岸时正好，谁也没吃到坨的。',
    ],
    'go:tower',
    '从塔上看浮灯',
  );
  letter(
    'littleWhale',
    (s) => s.neighborhood?.flags.includes('comet'),
    '橘灯埠放风筝的小朋友们',
    '给枕边的小洄',
    'whale',
    [
      '纸鲸收到了！Grok 说它想看远处。我们一人接上一截风筝线，让它飞得比面包铺的烟囱还高。',
      '站在那上面，肯定能看见你们阁楼的圆窗。请帮我们把这封信念给小洄听。',
    ],
    'go:attic',
    '去阁楼',
  );
  letter(
    'signal',
    (s) => s.neighborhood?.flags.includes('garland'),
    '阿桔',
    '回声屿的旗语',
    'heart',
    [
      '今天小朋友问我，屋檐下的旗子是什么意思。我说，绿色是「茶泡好了」，红色是「刚出炉」，白色是「碗筷多得很」。',
      '他们问有没有「今天别来」。我找了一圈，没找到。',
    ],
    'go:garden',
    '回前院',
  );
  V.availableMail = () => Object.keys(V.letters).filter((k) => V.letters[k].ready(E.state));
})();
