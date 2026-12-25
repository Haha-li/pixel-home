INSERT OR IGNORE INTO posts(id,cover,title,category,date,minutes,summary,body,code,tip,created_at) VALUES('cave','cave','把时间藏进一座像素世界','技术','2026.12.21','2','让天空随本地时间变化，不用每次刷新页面。','["最初，我在页面载入时读了一次时间。第二天醒来，窗外已经放晴，屏幕上却仍挂着月亮。问题不在调色板，而在于页面可能整夜都没关闭。","把时段判断写成一个只依赖日期的函数。每次时钟更新都用真实时间计算，不靠累加秒数。后台标签页即便暂停，恢复时也能立即追上现在。","我用半开区间写下黄昏的边界。这样，十七点整属于黄昏，二十点整则留给夜空。"]','const dusk = hour >= 17 && hour < 20','把系统时间当作输入，测试时就不用真的等到黄昏。','1797811200');
INSERT OR IGNORE INTO posts(id,cover,title,category,date,minutes,summary,body,code,tip,created_at) VALUES('sakura','sakura','春天，只需要五种粉色','设计','2026.12.14','1','用有限的颜色画出一条有纵深的樱花小路。','["第一版樱花林的每朵花都很漂亮，缩小以后却像一团噪点。我把画布缩到卡片实际显示的尺寸，先只画三块灰色。","前景树干最深，远处花冠接近天空，路面保留最亮的颜色。等剪影能一眼读懂，再加两种过渡色，撒几片落花。","最后我删掉一半花瓣。让眼睛有地方休息，春风才有穿过画面的空间。"]','--petal: #ffa3bc;
--shade: #ad477a;','先看缩略图，再决定哪里需要补细节。','1797206400');
INSERT OR IGNORE INTO posts(id,cover,title,category,date,minutes,summary,body,code,tip,created_at) VALUES('desk','desk','给书桌留一盏像素灯','随笔','2026.12.08','1','一台旧显示器，一杯热茶，和下班后的半小时。','["搬家时我留下了一盏旧台灯。它的灯罩有一道裂纹，亮起来时，墙上就多了一条细细的光。","我把这道光画进了自己的桌面。屏幕是偏冷的青绿，杯子边缘留一小块橙黄，不画灯泡也能看出光从哪里来。","现在每天收工前，我留半小时画一件手边的小东西。书桌没变大，能记住的细节却越来越多。"]','18:30  关掉通知
19:00  保存今天的小画','今天不妨从桌上最熟悉的一件物品画起。','1796688000');
INSERT OR IGNORE INTO posts(id,cover,title,category,date,minutes,summary,body,code,tip,created_at) VALUES('starry','starry','在星空下调试动画','技术','2026.11.29','2','让星星错开闪烁，也让不喜欢动效的人安心阅读。','["当所有星星一起变亮，夜空就像一盏呼吸灯。给每颗星分配不同的负延迟，页面打开时它们就已经在各自的节拍中。","位置和延迟都从序号推导，而不是在每次渲染时抽随机数。这样，时钟跳秒时星空不会重新排列。","文章页只保留安静的纸面。用户选择减少动态效果时，星星也应该停下来。"]','@media (prefers-reduced-motion: reduce) {
  .star { animation: none; }
}','只改变透明度，不必每帧重新计算布局。','1795910400');
INSERT OR IGNORE INTO shortcuts(id,name,url) VALUES(1,'GitHub','https://github.com');
INSERT OR IGNORE INTO shortcuts(id,name,url) VALUES(2,'B站','https://www.bilibili.com');
INSERT OR IGNORE INTO shortcuts(id,name,url) VALUES(3,'AI','https://chatgpt.com');
INSERT OR IGNORE INTO shortcuts(id,name,url) VALUES(4,'笔记','https://www.notion.so');
INSERT OR IGNORE INTO shortcuts(id,name,url) VALUES(5,'邮箱','https://mail.google.com');
INSERT OR IGNORE INTO shortcuts(id,name,url) VALUES(6,'文档','https://docs.google.com');
INSERT OR IGNORE INTO site_meta VALUES('coins','42');