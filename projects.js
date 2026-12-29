const profile = {
  signature:'WYL',
  github:'https://github.com/wyllllllllll',
  intro:['我关注计算机视觉与机器学习。','I work on computer vision and machine learning.'],
  sub:['机身上的痕迹，插画里交握的双手。\n模型能看懂这些细节吗？','From marks on an aircraft to hands in an illustration, I study what a model actually sees.'],
  works:[
    {id:'aviation', area:['计算机视觉','Computer vision'], name:['飞机雷击损伤定位','Aircraft damage detection'],
      short:['飞机损伤检测','Aircraft inspection'], image:'jet',
      lead:['同一个机身位置，换一束光，局部的深色痕迹还看得清吗？','Can you still see a mark on the same part of an aircraft when the light changes?'],
      steps:[
        [['仿真','Simulation'],['在 Blender 中固定相机和机体部位，改变环境。对比同一处表面在机库、阴天和傍晚的亮度与反光。','I compare the same surface in a hangar, under cloud cover and at dusk, holding the camera and aircraft geometry fixed in Blender.']],
        [['定位','Localization'],['检测框回答损伤在哪里，像素掩膜回答边界在哪里。两种输出对应不同的任务，不能直接比较分数。','A box locates a candidate region. A mask describes its boundary. They answer different questions and use different metrics.']],
        [['验证','Validation'],['反光、铆钉和阴影都可能干扰判断。项目把仿真外观复核与试板验证分开，避免把渲染质量当作实物检测能力。','Reflections, rivets and shadows can look like damage. We review render quality separately from performance on physical samples.']]
      ],
      takeaway:['仿真可以控制变量，但不能代替实物验证。这里的客机和光照是原创交互示意，不是现场影像或适航判断。','Simulation controls variables but cannot replace physical validation. This original model illustrates lighting, not operational airworthiness.']},
    {id:'pair',area:['生成视觉','Generative vision'],name:['Pair Studio','Pair Studio'],short:['Pair Studio','Pair Studio'],image:'pair',
      lead:['两张单人图，怎样变成一幅自然的牵手插画？','How can two separate portraits become one convincing illustration of people holding hands?'],
      steps:[
        [['动作','Pose'],['先定手腕、肩膀和身体的相对位置。自训 DirectPose 可从草图估计关节，OpenPose 在这里是骨架表示方式。也可以直接用预设骨架，再用 ControlNet 约束构图。','First position the shoulders, wrists and bodies. Our DirectPose model estimates joints from sketches. OpenPose provides the skeleton format. A preset pose is another option. ControlNet guides the composition.']],
        [['外观','Appearance'],['两张参考图分别提供外观。IP-Adapter Plus 按区域分配参考信息，让左右人物各自保留发型与服饰。也可以先用 SoloV2 给单人换姿。','IP-Adapter Plus assigns each reference to its own region to preserve distinct hair and clothing. SoloV2 can first repose each character separately.']],
        [['场景','Scene'],['分开生成再拼接，可以让手腕靠近，却很难同时处理遮挡和光向。把姿态、外观和场景一起交给 SDXL，让人物在同一幅画里生成。','Compositing separate renders brings wrists together but leaves occlusion and lighting unresolved. We condition SDXL on pose, appearance and setting in one generation.']]
      ],
      takeaway:['手腕对齐不等于手指正确。我们还会逐项检查交握、人物数量和衣饰变化。','Aligned wrists do not guarantee convincing fingers. We also inspect hand contact, character count and clothing drift.']},
    {id:'calibration',area:['机器学习','Machine learning'],name:['违约概率校准','Default risk calibration'],short:['概率校准','Calibration'],image:'risk',
      lead:['排序正确的模型，能把违约概率也说准吗？','Does a model that ranks risk well also predict accurate probabilities?'],
      steps:[
        [['固定分组','Group'],['先按原始森林得分分组。校准后不重新排序分组，才能对同一批样本比较预测与观察值。','Group loans by the original forest score. Keep membership fixed to compare predictions to the same outcomes.']],
        [['校准','Calibrate'],['用训练集折外预测拟合 Platt 和 Isotonic，再比较测试集上的结果。组误差是平均预测减去观察率。','Fit Platt and isotonic calibrators on out-of-fold predictions, then evaluate on the test set. Group error is mean prediction minus observed rate.']],
        [['误差分析','Evaluate'],['Brier 衡量概率和实际结果之间的均方误差，AUC 衡量排序。移除特征组后再比较 AUC，不能据此推断单变量的因果效应。','Brier measures squared probability error; AUC measures ranking. Removing groups of features helps assess the model, not individual causal effects.']]
      ],
      takeaway:['我负责概率校准、特征组消融、误差分析和复现核查。基模型由团队完成。','I worked on calibration, group ablation, error analysis and reproducibility checks. The team built the base models.']}
  ],
  talk:[
    ['先从一个很小的细节开始：一块深色区域。它可能是表面损伤，也可能只是阴影。在飞机损伤定位项目里，我们把镜头固定下来，只切换光照。这样比较时就知道，变化来自环境。接下来还要用实物检查模型。','Start with a dark patch. It might be damage or just a shadow. For the aircraft project, we fixed the camera and changed the lighting. That isolates one source of variation. We still need physical samples to test a detector.'],
    ['Pair Studio 里也有个容易被忽略的细节，就是两只手怎么碰在一起。我们试过先给两个人分别换姿，再把他们拼到一起。手腕可以对齐，手指却不一定自然。后来我们用骨架确定动作，让参考图分别控制两个人的外观，再把场景交给同一次生成。最后还是要把手放大看。','In Pair Studio, the detail is where two hands meet. We first posed each character separately and combined the images. The wrists lined up, but the fingers did not always make sense. We then used a shared skeleton, separate appearance references and a scene prompt to generate one picture. We still inspect the hands up close.'],
    ['最后看概率。我负责贷款模型的校准和误差分析。把同一组样本固定下来，就能看预测的违约比例离实际有多远。再看整个测试集，概率误差和排序能力要分开判断。这三个项目里，我关注的都是怎样设计一个能看出差异的对照。','Finally, consider probability. I handled calibration and error analysis for a loan model. By fixing the group, I can compare predicted and observed rates for the same loans. On the full test set I evaluate probability error separately from ranking. In all three projects, the key is choosing a comparison that reveals the difference.']
  ]
};
