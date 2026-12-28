'use strict';

// [English, 中文]. Frames are flattened presentation boards; each has its own caption.
const categories = [
  ['All', '全部'], ['Sites & apps', '网站与应用'], ['Work tools', '工作工具'], ['Metalwork', '金属设计']
];
const projects = [
  {
    id:'mark', category:2, name:['Dimension Studio','商品尺寸标注'],
    summary:['Draw the lines once for both metric and imperial size guides.','尺寸标一次，公制和英制商品图一起导出。'],
    frames:[
      ['Drawing a dimension','画一条尺寸线','Pick a product image on the left. Hold Shift to draw a straight line, then check the conversion in the panel on the right.','在左边选择商品图，按住 Shift 画出尺寸线，右侧可以直接核对换算结果。'],
      ['One drawing, two units','同一张图，两种单位','The two guides share the same endpoints. A 13 × 20 cm pouch measures 5.12 × 7.87 in when rounded to two decimal places.','两张图共用一组尺寸线。同一只 13 × 20 厘米的袋子，换算后约为 5.12 × 7.87 英寸。']
    ]
  },
  {
    id:'sunrise', category:3, cover:2, name:['First Light','山海初升'],
    summary:['A mountain sunrise in relief, colour and gold.','一枚徽章，留住日出时湖面上的那束光。'],
    frames:[
      ['The first impression','压印','The sun sits just above the ridge. I used its reflection to draw the eye across the lake.','太阳刚越过山脊。我把水面上的反光分成一段段短线，让视线沿着湖面走向远山。'],
      ['Filling the valleys','填色','Deep blue and turquoise separate the ridges. The fine gold edges stay visible between colours.','用深蓝和青绿分开远近山脊，颜色交界处保留细金边。'],
      ['The finishing mark','落印','A compass at the foot of the lake completes the design. Compare the two finishes with the slider.','最后在湖面下方落一枚罗盘印记。打开工艺对比，拖动分界线看压印与成品的差别。']
    ]
  },
  {
    id:'pouch',category:1,name:['Pouch Studio','包装选型与询价'],
    summary:['Choose a pouch, its finish and its closure before requesting a quote.','从袋型出发，选好尺寸、表面和封口再询价。'],
    frames:[
      ['Choosing a pouch','先看袋型','A plain pouch puts the silhouette first. It is easier to compare the base and seams without a printed label.','先用素色袋展示轮廓。没有印刷图案遮挡，袋底和封边更容易对比。'],
      ['From shape to specifications','从袋型到规格','A buyer can review the selected pouch alongside the choices needed for a quote.','让选中的袋型和询价所需的规格放在一起，随时核对选了什么。']
    ]
  },
  {
    id:'find',category:1,name:['Find You','Find You'],
    summary:['Find a hackathon teammate with a short voice note.','说说想做的游戏，找到愿意为它配乐的队友。'],
    frames:[
      ['A voice introduction','语音介绍','Tell a personal AI agent what you want to build and who you need in a short voice note.','花一两分钟，向个人智能体说说想做的事和希望遇到的搭档。'],
      ['A shared project','寻找队友','One person needs music for a game. Another wants to write a soundtrack. Their agents find the connection.','一个人做的小游戏缺配乐，另一个人正想给游戏作曲。智能体从两段介绍里找到了交集。'],
      ['A mutual choice','双向确认','Each person gets to decide. The introduction only happens if both say yes.','是否见面，各自决定。双方都愿意，才会开启对话。']
    ]
  },
  {
    id:'factory',category:2,name:['Factory Handoff','工厂协作'],
    summary:['Keep each factory task beside the artwork it needs.','把每件产品的任务和对应图稿放在一起。'],
    frames:[
      ['Task inbox','任务收件箱','Follow each product separately, from a new enquiry to a finished piece.','把每件产品单独列为任务，从询价到完成，按当前阶段查找。'],
      ['Artwork review','图稿确认','The reviewer sees the chosen artwork and its instructions together. Other conversations stay out of the handoff.','把选定的图稿和相关要求放在同一处。只交接这一步需要的资料。']
    ]
  },
  {
    id:'shop',category:1,name:['Badge Studio','徽章定制商城'],
    summary:['Try two finishes and compare them at the same quantity.','只填一次数量，并排比较两款徽章。'],
    frames:[
      ['Configure a badge','定制商品页','I used my mountain design as the sample. The artwork stays in view as the options change.','我用自己的山海徽章做了样品。挑选规格时，始终能看到正在定制的款式。'],
      ['Side by side','同数量对比','Set the quantity once for both styles and compare the details side by side.','两种款式共用一个数量，工艺差别并排看，不必来回切页。']
    ]
  },
  {
    id:'voyager',category:3,name:['Voyager','旅行者号探测器'],
    summary:['A study of the spacecraft’s silhouette in warm metal against a dark sky.','用深色星空衬托探测器的金属轮廓。'],
    frames:[
      ['The spacecraft','探测器结构','The dish, antenna and narrow support arms give the spacecraft its silhouette.','把天线、抛物面和细长的支撑结构拆开推敲，让探测器的轮廓保有辨识度。']
    ]
  },
  {
    id:'desk',category:2,name:['Follow-up Desk','客户跟进工作台'],
    summary:['Prepare replies together. Review each one on its own.','一批询盘一起拟稿，每封回复单独审核。'],
    frames:[
      ['Today’s follow-ups','跟进总览','The follow-up queue sits next to the contact schedule, so the next action and its timing are visible together.','把待办和时间线并排放，让接手询盘的人知道先处理哪一条。'],
      ['Review each draft','逐封审核','Draft several replies together, then check each one before it goes out. The preview sends no mail.','批量准备草稿，再逐封核对内容。画面只是演示，不会实际发送邮件。']
    ]
  },
  {
    id:'crm',category:2,name:['Team Tasks','团队任务管理'],
    summary:['Separate the work still due from the work awaiting review.','分清哪些任务还没交，哪些在等验收。'],
    frames:[
      ['Delivery overview','交付总览','A submitted task belongs in the review queue. Keeping the two counts separate makes the remaining workload clearer.','待交付和待验收分开统计，避免把已经提交的任务当成还没做完。'],
      ['Project details','项目任务树','Open a project to see its smaller tasks and how far each one has progressed.','展开项目，沿着任务树看每一项子任务走到了哪一步。']
    ]
  }
];

// Short design decisions for the nine projects, paired with the actual image captions.
const designNotes = {
  mark:['I separated the line from its label. Changing units now updates the number without moving either endpoint.','我把尺寸线和数字分开处理。切换单位时只换数字，两个端点留在原位。'],
  sunrise:['I wanted the eye to travel from the compass to the summit. The broken reflection on the lake draws that line.','我想让视线从罗盘一路走到山顶。水面上断续的倒影，刚好连起这两点。'],
  pouch:['I removed the printed artwork so buyers could compare the silhouettes first. The chosen shape stays visible as they specify the details.','我先拿掉包装印花，让买家看清袋形。开始选规格后，刚才选中的袋子始终留在视野里。'],
  find:['I started with two voices. The waves move closer as their ideas overlap, but only the people can choose to meet.','我从两段声音出发。想法有交集时，两道声波靠近。至于见不见面，交给双方决定。'],
  factory:['I made the product the unit of work. Each task carries its own artwork and review notes, even when several items share an order.','同一张订单里可能有好几种产品。我把任务拆到每件产品上，让它带着自己的图稿和核对项流转。'],
  shop:['I fixed the artwork and quantity across both options. That leaves the finish and the edge treatment to compare.','我让两款共用同一张图稿和同一个数量，把工艺和边缘的差别留给买家比较。'],
  voyager:['I tilted the orbit lines to carry the eye along the spacecraft. Thin highlights keep its long arms legible against the sky.','我让轨道线斜穿画面，引导视线沿探测器展开。细金色高光勾出支架，让它在星空里依然清晰。'],
  desk:['I put each draft next to the enquiry it answers. The team can draft in batches and still review every reply in context.','我把询盘和对应的回复放在一起。团队可以批量拟稿，逐封审核时也能随时对照原文。'],
  crm:['I gave submissions and approvals separate counts. Now a designer can see what’s due and a reviewer can see what’s waiting.','我把「提交」和「验收」拆成两个状态，让交付的人和验收的人各自看清手头还剩几件事。']
};

const making = [
  ['Why draw the same lines twice for two markets? Switch between centimetres and inches. Only the labels change.','同一个袋子，为什么换个市场就要重画一遍？点一下图上的 cm 和 in，数字和单位会变，尺寸线留在原位。'],
  ['I used AI to prototype an editor. Draw a line on the photo once and the side panel shows its length in both units.','我用 AI 做出标注原型。在商品图上画一次线，右侧面板就能同时显示公制和英制尺寸。'],
  ['I compare the two exports side by side. A 13 cm width should read 5.12 in, and both arrows should land on the same edges.','我把两张导出图并排检查。13 厘米换算后应为 5.12 英寸，箭头也要指在袋子的同一处。']
];
