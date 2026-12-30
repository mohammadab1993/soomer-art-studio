/* =========================================================
   SOOMER — Generative artwork + room scenes (SVG)
   Placeholder visuals in brand palette. If a product has
   `img`, the real photo is used instead (see ART.media()).
   ========================================================= */
const ART = (() => {
  const cache = new Map();
  let inst=0;
  /* make gradient/clip ids unique per rendered instance (shared fx-* filters stay global) */
  const U=s=>{const n=++inst;return s.replace(/id="(?!fx-)([^"]+)"/g,`id="$1_${n}"`).replace(/url\(#(?!fx-)([^)]+)\)/g,`url(#$1_${n})`)};
  function rng(seed){let a=(seed*2654435761)>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  const r1 = n => Math.round(n*10)/10;
  const pick = (R,a) => a[Math.floor(R()*a.length)];
  const hex2rgb = h => {h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
  const rgb2hex = a => '#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  const shade = (h,t) => {const c=hex2rgb(h);return rgb2hex(c.map(v=>t>0?v+(255-v)*t:v*(1+t)))};
  const mix = (a,b,t) => {const A=hex2rgb(a),B=hex2rgb(b);return rgb2hex(A.map((v,i)=>v+(B[i]-v)*t))};

  /* ---------- shared defs (filters referenced by every artwork) ---------- */
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <symbol id="lg-mark" viewBox="95 210 885 512"><path pathLength="1" fill-rule="evenodd" d="M686.3 716.3C685.1 716.1 683.0 714.8 681.6 713.5L679.0 711.1L679.0 660.5L679.0 610.0L671.2 610.0C667.0 610.0 662.6 609.7 661.4 609.4C659.4 608.9 659.3 609.3 658.6 621.7C657.6 641.1 655.1 661.4 653.1 668.1C647.8 685.1 631.1 699.4 610.5 704.7C604.0 706.4 596.4 706.5 497.3 706.3C381.2 706.1 385.5 706.3 373.0 700.3C365.7 696.8 356.1 687.1 352.4 679.5L349.5 673.5L349.5 604.5C349.5 566.5 349.8 491.3 350.3 437.2L351.0 339.0L344.8 339.0C341.3 339.0 332.4 339.7 325.0 340.5C285.9 345.0 254.1 355.8 227.0 373.7C211.3 384.1 191.4 404.0 181.1 419.5C157.0 455.9 144.0 501.8 144.0 550.7C144.0 559.7 143.5 568.1 142.9 569.7C138.2 582.2 113.6 588.0 103.9 578.9L100.8 576.0L101.3 550.7C101.7 529.5 102.2 523.2 104.3 511.0C112.1 467.1 128.9 428.8 153.7 398.0C161.5 388.3 179.3 371.2 189.3 363.6C213.0 345.9 243.1 331.2 273.5 322.5C285.9 318.9 309.1 314.4 323.9 312.5C349.6 309.4 395.2 308.3 409.6 310.6L412.8 311.0L413.4 300.3C414.6 281.5 417.0 260.4 418.5 255.2C423.1 239.8 438.7 226.5 460.0 219.8L467.5 217.5L575.5 217.5C664.3 217.5 684.5 217.7 689.0 218.9C702.4 222.3 714.0 231.2 719.6 242.5L722.5 248.5L722.3 416.8L722.1 585.1L727.3 584.6C730.2 584.3 736.1 583.8 740.5 583.5C762.2 581.8 788.2 576.3 806.7 569.4C874.0 544.3 915.3 487.0 926.5 403.4C927.4 396.8 928.2 382.6 928.4 371.7L928.7 351.9L931.9 348.6C941.1 339.1 961.4 336.2 968.9 343.1L971.2 345.3L970.7 370.4C970.3 389.7 969.7 398.4 968.1 408.0C959.0 460.9 938.5 502.9 905.3 536.4C888.5 553.3 870.0 566.5 846.9 578.0C811.9 595.6 776.9 604.9 728.8 609.5L722.0 610.2L722.0 656.0C722.0 688.5 721.7 702.6 720.8 704.4C719.2 708.1 710.4 713.7 703.5 715.5C697.9 716.9 691.2 717.2 686.3 716.3ZM606.5 676.4C609.6 673.3 610.8 670.5 611.8 664.0C613.7 652.4 615.2 633.3 615.4 618.3L615.5 603.7L603.3 600.9C576.8 594.8 545.1 582.2 525.5 570.0C498.6 553.2 474.0 529.2 457.4 503.5C432.3 464.6 417.9 416.4 413.9 358.4L412.7 341.1L407.1 340.5C404.0 340.2 399.9 339.7 397.9 339.5L394.3 339.0L393.7 410.8C393.3 450.2 392.7 522.4 392.3 571.2L391.7 659.8L394.4 665.4C397.3 671.2 400.9 674.5 406.9 676.6C409.7 677.6 430.9 677.9 507.7 678.0C596.5 678.0 605.0 677.9 606.5 676.4ZM679.3 532.8C680.5 444.2 680.2 263.3 678.8 258.9C677.3 253.8 671.9 247.5 666.6 244.7L662.5 242.5L565.4 242.2L468.2 241.9L465.2 244.4C463.5 245.9 461.8 248.7 461.1 251.2C459.3 257.9 457.0 280.8 456.3 299.5L455.7 316.6L464.1 318.4C528.5 332.2 581.4 367.1 613.9 417.0C622.3 429.8 634.7 455.0 639.9 469.6C650.3 498.9 656.8 533.0 658.6 568.2L659.3 582.0L662.4 582.5C665.3 583.0 670.4 583.5 676.1 583.8L678.7 584.0L679.3 532.8ZM615.0 569.0C615.0 562.3 611.2 534.9 608.4 521.9C592.8 447.7 557.8 397.6 500.0 366.7C487.0 359.7 458.6 349.0 457.2 350.5C456.9 350.8 457.4 357.9 458.4 366.2C470.5 471.8 519.4 540.2 604.0 569.5C609.2 571.4 613.8 572.9 614.2 572.9C614.7 573.0 615.0 571.2 615.0 569.0Z"/></symbol><symbol id="lg-fa" viewBox="98 714 876 106"><path fill-rule="evenodd" d="M103.4 811.4C103.0 809.4 103.1 807.5 103.6 807.1C104.1 806.7 107.5 805.5 111.3 804.5C123.9 801.2 129.9 794.3 130.0 782.9C130.0 779.9 129.3 775.2 128.4 772.6C126.6 767.3 127.0 766.3 131.7 765.4C134.7 764.8 134.8 764.9 137.0 771.4C138.4 775.6 140.0 778.6 141.5 779.6C143.5 780.9 149.5 781.1 182.7 781.1C227.5 781.0 224.2 781.7 230.2 770.5C232.2 766.7 235.7 761.8 237.9 759.8C241.6 756.3 242.4 756.0 247.7 756.0C252.3 756.0 254.3 756.5 257.2 758.5C266.6 764.9 267.8 782.3 259.4 788.9C256.9 790.9 255.6 791.1 249.3 790.8C243.1 790.5 241.5 790.0 237.5 787.2L233.0 784.0L228.8 787.0L224.7 790.0L182.9 790.0C156.1 790.0 140.9 789.6 140.5 789.0C139.4 787.2 138.0 787.9 138.0 790.3C138.0 794.6 133.0 802.9 128.2 806.6C124.0 809.8 115.3 813.0 107.3 814.4C104.3 814.9 104.0 814.7 103.4 811.4ZM277.1 811.3C276.5 809.3 276.3 807.3 276.5 806.9C276.8 806.5 278.9 805.9 281.3 805.5C290.6 803.9 298.8 799.3 301.5 794.0C302.3 792.4 303.0 790.9 303.0 790.5C303.0 790.2 299.8 790.0 296.0 790.0C282.6 790.0 277.6 785.4 278.3 773.9C279.1 761.8 285.0 755.0 294.8 755.0C298.7 755.0 300.5 755.6 302.8 757.5C306.2 760.4 309.6 766.9 310.5 772.6C310.8 774.7 311.3 777.6 311.6 779.0L312.0 781.5L344.6 781.2C362.4 781.1 378.2 780.5 379.6 780.0C383.0 778.7 385.4 772.8 384.5 767.4C383.9 763.3 384.0 763.2 387.2 762.7C389.0 762.4 390.9 762.6 391.4 763.0C391.8 763.5 392.6 766.9 392.9 770.6C393.8 778.7 395.9 781.0 402.5 781.0C406.1 781.0 407.3 780.5 409.4 777.9C411.5 775.4 412.0 773.8 412.0 769.0C412.0 763.3 412.0 763.2 415.2 762.6C416.9 762.3 418.7 762.3 419.1 762.7C419.5 763.2 420.0 766.6 420.2 770.4C420.7 778.3 422.8 781.0 428.6 781.0C434.3 781.0 436.8 774.8 435.0 764.8C434.4 761.5 434.2 758.4 434.7 758.0C435.1 757.6 436.9 756.9 438.7 756.5C441.7 755.9 441.9 756.1 442.9 759.7C444.7 765.9 444.2 776.9 442.0 781.7C439.4 787.5 435.1 790.0 427.7 790.0C422.6 790.0 421.5 789.6 419.1 787.2L416.3 784.4L413.1 786.9C410.7 788.7 408.2 789.5 404.0 789.8C396.6 790.3 394.0 789.7 390.8 786.5C388.5 784.3 388.1 784.2 387.0 785.5C383.9 789.3 382.0 789.5 346.6 790.0L311.8 790.5L309.8 795.7C306.3 805.3 296.1 811.9 281.3 814.4C278.3 814.9 278.0 814.7 277.1 811.3ZM474.1 811.3C473.5 809.3 473.3 807.4 473.5 807.0C473.8 806.6 475.9 806.0 478.2 805.6C487.9 804.0 495.8 798.7 499.1 791.5C501.4 786.5 501.5 781.3 499.3 773.7C497.7 768.0 497.7 767.7 499.5 766.4C503.6 763.4 505.6 764.6 507.5 771.1C510.1 779.7 512.1 781.0 523.1 781.0C536.6 781.0 539.0 779.1 539.0 768.1C539.0 762.4 539.1 762.2 542.1 761.6C543.8 761.3 545.5 761.2 546.0 761.5C546.4 761.7 547.0 765.2 547.2 769.1C547.7 774.9 548.2 776.6 550.1 778.5C552.7 781.0 554.2 781.3 566.3 781.1L574.2 781.0L571.6 777.9C570.2 776.2 568.7 773.7 568.4 772.4C566.7 765.7 570.8 756.7 577.0 753.5C580.8 751.5 589.3 751.6 593.6 753.6C601.7 757.4 604.1 767.8 598.7 775.9C597.2 778.1 596.0 780.2 596.0 780.5C596.0 780.8 599.1 781.0 602.9 781.0C611.9 781.0 614.5 779.1 614.5 772.8C614.5 765.5 607.8 758.5 593.8 751.0C590.6 749.3 588.0 747.3 588.0 746.5C588.0 744.2 590.2 740.0 591.5 740.0C592.1 740.0 596.6 742.3 601.4 745.2C611.6 751.3 619.9 759.6 622.4 766.2C625.7 774.7 622.4 784.5 615.0 788.2C610.6 790.5 599.0 790.6 591.0 788.5C585.8 787.2 584.5 787.2 578.8 788.5C569.7 790.6 551.2 790.5 548.0 788.3C546.6 787.4 545.1 786.0 544.7 785.2C544.0 784.1 543.5 784.1 542.1 785.4C538.4 788.7 533.2 790.0 523.0 790.0C517.4 790.0 512.0 789.5 510.9 789.0C509.4 788.1 509.0 788.3 509.0 789.7C508.9 792.8 505.0 800.3 501.7 803.8C496.7 809.0 489.2 812.4 478.3 814.4C475.3 814.9 475.0 814.7 474.1 811.3ZM658.4 813.7C658.2 813.0 657.8 811.1 657.7 809.5C657.5 806.8 657.8 806.6 664.1 805.0C667.8 804.0 672.7 802.2 675.1 800.9C679.5 798.5 684.4 792.5 683.4 790.9C683.1 790.4 679.7 790.0 675.9 790.0C668.2 790.0 664.4 788.6 661.1 784.4C656.2 778.2 659.9 761.4 667.2 757.0C671.5 754.4 678.5 754.4 682.8 757.0C686.9 759.5 690.8 767.5 691.8 775.6L692.5 781.5L702.0 781.1C712.8 780.7 715.4 780.0 717.0 776.9C718.4 774.3 718.7 767.3 717.7 760.9L716.9 756.3L720.9 755.3L724.9 754.2L726.1 759.8C727.7 767.6 726.8 778.0 724.2 782.2C720.5 788.1 717.0 789.4 703.9 789.8L692.4 790.2L690.7 795.1C686.9 805.7 678.3 811.5 662.2 814.4C660.0 814.8 658.8 814.5 658.4 813.7ZM791.5 811.6C790.6 807.2 791.2 806.4 795.7 805.5C803.2 804.1 809.8 800.9 813.4 797.0C818.8 791.0 818.3 790.0 809.9 790.0C800.4 790.0 796.3 788.0 793.8 782.2C790.4 774.5 793.2 763.4 800.0 757.6C803.9 754.4 811.5 754.0 816.2 756.8C819.9 759.0 824.6 768.6 825.5 775.8C825.9 778.7 826.7 781.3 827.4 781.6C828.0 781.8 832.8 781.6 837.9 781.1C849.8 780.0 851.0 778.9 851.0 769.0L851.0 762.2L854.1 761.6C855.8 761.3 857.6 761.2 858.0 761.5C858.4 761.8 859.1 765.2 859.5 769.2C860.3 777.3 862.8 780.9 867.7 781.1C873.5 781.3 879.4 780.8 881.7 779.9C885.0 778.7 887.3 772.7 886.5 767.4C885.9 763.3 886.0 763.2 889.2 762.7C891.0 762.4 892.8 762.5 893.3 762.9C893.7 763.3 894.4 766.7 894.9 770.5C895.8 778.7 897.9 781.0 904.4 781.0C910.7 781.0 913.3 777.8 913.8 769.6C914.2 763.6 914.4 763.2 916.8 762.7C921.1 761.9 921.8 762.7 922.2 770.2C922.6 778.3 924.7 781.0 930.6 781.0C936.3 781.0 938.8 774.8 937.0 764.8C936.4 761.5 936.2 758.4 936.7 758.0C937.1 757.6 938.9 756.9 940.7 756.5C943.7 755.9 943.9 756.1 944.9 759.7C946.7 765.9 946.2 776.9 944.0 781.7C941.4 787.5 937.1 790.0 929.7 790.0C924.5 790.0 923.5 789.6 920.9 787.0L917.9 784.1L915.9 786.1C910.1 791.9 895.4 791.4 891.7 785.3C891.0 784.2 890.2 784.5 887.9 786.4C884.2 789.6 880.3 790.3 869.6 789.9C861.9 789.5 860.9 789.2 858.2 786.7C856.3 784.9 855.0 784.2 854.5 784.9C854.2 785.5 852.1 786.9 850.0 788.0C846.9 789.6 844.1 790.0 836.1 790.0L826.2 790.0L825.0 793.8C821.4 805.2 812.2 811.7 795.8 814.5C792.2 815.1 792.1 815.0 791.5 811.6ZM701.2 809.7L698.0 806.4L701.8 802.7C703.9 800.7 706.0 799.0 706.5 799.0C708.0 799.0 713.0 804.3 713.0 805.9C713.0 807.9 708.0 813.0 706.0 813.0C705.1 813.0 703.0 811.5 701.2 809.7ZM717.7 810.2C716.2 808.7 715.0 806.9 715.0 806.4C715.0 805.2 721.2 799.0 722.5 799.0C724.0 799.0 729.0 804.3 729.0 805.9C729.0 807.9 724.0 813.0 722.0 813.0C721.1 813.0 719.2 811.7 717.7 810.2ZM741.4 788.7C741.1 787.9 741.0 785.7 741.2 784.0L741.5 780.7L751.1 780.9C776.2 781.4 778.0 769.5 755.2 752.1C752.9 750.3 751.0 748.5 751.0 748.2C751.0 747.8 752.1 746.2 753.4 744.5L755.8 741.5L761.4 745.4C770.1 751.4 776.7 759.2 778.6 765.7C781.5 775.6 778.7 783.0 770.7 787.2C765.1 790.1 742.4 791.2 741.4 788.7ZM961.2 754.8L961.5 719.5L965.5 719.5L969.5 719.5L969.5 754.5L969.5 789.5L965.2 789.8L961.0 790.1L961.2 754.8ZM254.5 780.5C257.4 777.7 257.6 775.4 255.6 770.5C252.9 764.1 246.7 763.1 241.4 768.4C237.3 772.5 237.1 774.8 240.8 778.3C246.1 783.4 250.9 784.2 254.5 780.5ZM302.9 776.8C301.2 767.7 298.2 763.6 293.4 764.2C287.7 764.9 284.0 774.6 288.0 778.8C289.8 780.7 291.1 781.0 296.9 781.0L303.7 781.0L302.9 776.8ZM684.0 778.2C683.9 774.6 681.6 768.3 679.4 765.9C675.2 761.2 668.2 765.4 667.3 773.3C666.6 779.2 669.0 781.0 677.7 781.0C683.9 781.0 684.0 781.0 684.0 778.2ZM817.5 776.8C816.5 770.8 814.1 766.0 811.4 764.8C806.1 762.3 801.0 767.0 801.0 774.4C801.0 779.3 803.8 781.0 811.8 781.0L818.2 781.0L817.5 776.8ZM590.6 773.6C594.5 769.7 594.9 766.4 591.9 762.6C590.3 760.6 589.0 760.0 585.9 760.0C577.5 760.0 573.8 769.1 580.1 774.4C584.2 777.9 586.5 777.7 590.6 773.6ZM535.0 746.5L531.6 743.0L535.0 739.5C536.9 737.6 539.1 736.0 539.9 736.0C541.7 736.0 547.0 740.9 547.0 742.5C547.0 743.9 540.8 750.0 539.4 750.0C538.8 750.0 536.9 748.4 535.0 746.5ZM836.2 746.7C834.4 744.9 833.0 742.9 833.0 742.4C833.0 740.7 838.5 736.0 840.5 736.0C842.6 736.0 848.0 740.7 848.0 742.5C848.0 743.9 841.8 750.0 840.4 750.0C839.8 750.0 838.0 748.5 836.2 746.7ZM852.7 747.2C851.2 745.7 850.0 743.7 850.0 742.9C850.0 741.0 855.1 736.0 857.0 736.0C858.7 736.0 864.0 740.9 864.0 742.5C864.0 743.9 857.8 750.0 856.4 750.0C855.8 750.0 854.2 748.7 852.7 747.2Z"/></symbol><symbol id="lg-en" viewBox="104 826 874 54"><path fill-rule="evenodd" d="M221.7 873.2C220.3 871.7 220.0 869.1 220.0 859.7L220.0 848.0L217.0 848.0C215.0 848.0 214.0 847.5 214.0 846.5C214.0 845.5 215.0 845.0 217.0 845.0C219.8 845.0 220.0 844.8 220.0 841.0C220.0 837.7 220.3 837.0 222.0 837.0C223.7 837.0 224.0 837.7 224.0 841.0C224.0 844.8 224.2 845.0 227.0 845.0C229.0 845.0 230.0 845.5 230.0 846.5C230.0 847.5 229.0 848.0 227.0 848.0L224.0 848.0L224.0 857.9C224.0 869.5 224.4 871.0 227.6 871.0C229.3 871.0 230.0 871.6 230.0 873.0C230.0 874.6 229.3 875.0 226.7 875.0C224.7 875.0 222.6 874.2 221.7 873.2ZM313.0 873.2C309.6 871.4 305.6 865.5 306.6 863.8C307.8 862.0 311.0 863.1 311.6 865.5C312.5 869.0 315.7 871.0 320.5 871.0C325.7 871.0 329.0 868.7 329.0 865.1C329.0 861.0 327.2 859.3 320.1 856.5C311.5 853.2 308.0 849.8 308.0 844.8C308.0 842.1 308.8 840.2 310.8 837.9C316.2 831.9 329.0 833.2 332.5 840.1C334.6 844.0 334.4 845.0 331.5 845.0C330.0 845.0 329.0 844.4 329.0 843.5C329.0 840.7 324.8 838.0 320.5 838.0C315.5 838.0 313.0 840.3 313.0 844.8C313.0 848.5 314.7 849.8 323.2 853.0C333.7 856.9 337.0 864.6 331.1 871.2C328.7 873.9 327.5 874.4 322.4 874.7C318.0 875.0 315.6 874.7 313.0 873.2ZM370.3 874.2C368.0 872.8 367.0 867.8 367.0 857.9C367.0 848.0 367.0 848.0 364.5 848.0C362.9 848.0 362.0 847.4 362.0 846.5C362.0 845.6 362.9 845.0 364.4 845.0C366.5 845.0 366.9 844.5 367.2 841.2C367.4 838.2 367.9 837.4 369.8 837.2C371.8 836.9 372.0 837.3 372.0 840.9C372.0 844.8 372.2 845.0 375.0 845.0C377.0 845.0 378.0 845.5 378.0 846.5C378.0 847.5 377.0 848.0 375.0 848.0L371.9 848.0L372.2 859.2L372.5 870.5L375.2 870.8C377.2 871.0 378.0 871.7 378.0 873.1C378.0 874.6 377.3 875.0 374.8 875.0C373.0 875.0 371.0 874.6 370.3 874.2ZM413.2 874.3C410.2 873.1 409.0 868.2 409.0 856.5C409.0 845.0 409.0 844.9 411.2 845.2C413.4 845.5 413.5 845.9 413.8 856.9C413.9 863.3 414.6 869.0 415.2 869.7C416.7 871.6 422.4 871.3 424.3 869.2C425.5 867.8 426.0 864.9 426.2 856.5C426.5 846.0 426.6 845.5 428.8 845.2C431.0 844.9 431.0 844.9 431.0 859.9C431.0 874.4 430.9 875.0 429.0 875.0C427.9 875.0 426.7 874.3 426.4 873.5C425.9 872.2 425.6 872.2 423.7 873.5C421.6 874.9 415.9 875.4 413.2 874.3ZM468.5 872.8C465.0 870.1 463.0 865.3 463.0 859.5C463.0 853.7 465.0 848.9 468.5 846.2C471.8 843.6 475.0 843.4 479.0 845.5L482.0 847.1L482.0 839.5C482.0 832.2 482.1 831.9 484.2 832.2C486.5 832.5 486.5 832.6 486.8 853.3C487.0 871.9 486.9 874.1 485.4 874.7C484.4 875.1 483.2 874.7 482.6 873.8C481.6 872.4 481.2 872.4 479.5 873.6C476.7 875.7 471.7 875.3 468.5 872.8ZM562.0 871.2C557.5 866.7 556.2 861.1 558.0 854.5C561.4 842.3 576.1 840.3 581.1 851.3C586.3 862.9 580.5 875.0 569.6 875.0C566.5 875.0 565.1 874.3 562.0 871.2ZM667.5 873.6C663.6 871.9 661.1 869.0 660.8 865.9C660.6 864.1 661.0 863.4 662.8 863.2C664.3 863.0 665.0 863.4 665.0 864.5C665.0 865.4 666.1 867.2 667.5 868.5C672.5 873.6 683.0 870.9 683.0 864.6C683.0 862.2 678.0 857.0 675.7 857.0C675.0 857.0 672.2 855.9 669.3 854.6C662.6 851.4 660.3 847.4 661.9 841.9C663.6 836.4 668.5 833.6 675.6 834.2C680.1 834.6 681.7 835.2 684.0 837.6C685.5 839.2 687.1 841.5 687.5 842.8C688.0 844.7 687.8 845.0 685.6 845.0C684.2 845.0 683.0 844.5 683.0 844.0C683.0 843.4 681.9 841.8 680.5 840.5C677.3 837.2 671.0 837.0 668.0 840.2C663.8 844.8 666.4 848.8 675.9 852.4C683.5 855.4 686.7 858.1 687.6 862.5C689.4 871.8 677.8 878.1 667.5 873.6ZM724.4 873.1C718.3 869.4 716.2 859.5 719.9 851.3C725.0 840.3 739.6 842.3 743.0 854.5C746.8 868.2 735.3 879.7 724.4 873.1ZM780.4 873.1C772.9 868.5 772.0 854.2 778.8 847.7C784.9 841.8 794.2 843.6 798.0 851.4C804.8 865.5 792.6 880.5 780.4 873.1ZM911.5 874.0C906.9 872.2 904.6 868.2 904.2 861.6C903.7 854.0 905.8 848.7 910.4 845.8C914.3 843.4 920.2 843.9 923.5 847.0C925.9 849.3 928.7 858.1 927.5 860.0C927.2 860.6 922.9 861.0 917.4 861.0C908.0 861.0 907.9 861.0 908.5 863.2C910.5 870.1 917.0 873.0 922.4 869.5C924.8 867.9 927.0 868.2 927.0 870.1C927.0 870.6 925.5 871.9 923.8 873.0C920.4 875.0 915.0 875.5 911.5 874.0ZM110.2 873.1C110.3 872.7 113.6 863.9 117.5 853.6C126.8 828.7 126.4 828.7 135.9 854.0C139.8 864.5 143.0 873.3 143.0 873.5C143.0 873.8 142.0 874.0 140.7 874.0C138.9 874.0 138.1 873.0 136.7 869.0L134.9 864.0L126.5 864.0L118.2 864.0L116.5 869.0C115.1 873.2 114.5 874.0 112.3 874.0C111.0 874.0 110.0 873.6 110.2 873.1ZM174.0 859.6C174.0 845.7 174.1 845.0 176.0 845.0C177.2 845.0 178.0 845.7 178.0 846.6C178.0 847.9 178.5 847.8 180.6 846.1C182.1 844.9 184.4 844.0 185.7 844.0C187.7 844.0 188.1 844.4 187.8 846.2C187.6 848.0 186.7 848.6 184.3 848.8C182.6 849.0 180.7 849.7 180.1 850.4C179.5 851.1 178.9 856.5 178.8 862.6C178.5 873.0 178.4 873.5 176.2 873.8C174.0 874.1 174.0 874.1 174.0 859.6ZM520.0 859.5L520.0 845.0L522.5 845.0L525.0 845.0L525.0 859.5L525.0 874.0L522.5 874.0L520.0 874.0L520.0 859.5ZM832.0 854.4L832.0 834.9L835.6 835.2L839.3 835.5L845.5 851.5L851.7 867.5L853.2 864.0C854.0 862.1 856.9 854.8 859.6 847.8C864.5 835.0 864.5 835.0 867.7 835.0L871.0 835.0L871.0 854.5L871.0 874.0L868.4 874.0L865.8 874.0L866.2 858.0C866.4 849.2 866.5 842.0 866.5 842.0C866.4 842.0 863.5 849.2 860.0 858.0C851.7 878.9 851.8 878.9 843.6 858.0L837.5 842.5L837.2 858.2L836.9 874.0L834.5 874.0L832.0 874.0L832.0 854.4ZM959.0 859.6L959.0 845.0L961.5 845.0C962.9 845.0 964.0 845.5 964.0 846.1C964.0 846.6 965.0 846.4 966.2 845.6C969.5 843.3 973.0 843.5 973.0 846.0C973.0 847.1 972.4 848.2 971.8 848.4C971.1 848.6 969.1 849.1 967.5 849.6L964.5 850.5L964.0 862.0C963.5 873.0 963.4 873.5 961.2 873.8C959.0 874.1 959.0 874.1 959.0 859.6ZM480.0 869.0C481.6 867.4 482.0 865.7 482.0 859.5C482.0 850.9 480.2 848.0 475.1 848.0C470.4 848.0 468.0 851.9 468.0 859.5C468.0 864.3 468.5 866.3 470.1 868.4C472.6 871.6 477.1 871.9 480.0 869.0ZM575.9 868.4C579.7 863.5 578.1 850.4 573.5 848.6C566.2 845.8 560.5 853.4 562.4 863.3C563.8 870.8 571.7 873.8 575.9 868.4ZM735.9 869.1C737.0 868.0 738.2 865.5 738.6 863.5C740.5 853.4 734.9 845.8 727.5 848.6C722.9 850.4 721.3 863.5 725.1 868.4C727.6 871.6 733.0 872.0 735.9 869.1ZM793.0 867.8C795.4 863.8 795.6 856.1 793.5 852.0C791.9 848.8 788.4 847.4 784.7 848.4C779.3 849.7 777.1 861.3 781.0 867.8C782.7 870.6 783.5 871.0 787.0 871.0C790.5 871.0 791.3 870.6 793.0 867.8ZM133.0 859.1C133.0 857.7 126.8 840.8 126.5 841.2C126.2 841.6 120.0 859.0 120.0 859.6C120.0 859.8 122.9 860.0 126.5 860.0C130.1 860.0 133.0 859.6 133.0 859.1ZM923.0 855.1C923.0 851.9 919.1 848.0 916.0 848.0C912.9 848.0 909.0 851.9 909.0 855.1C909.0 856.8 909.8 857.0 916.0 857.0C922.2 857.0 923.0 856.8 923.0 855.1ZM520.4 837.5C519.6 835.6 520.7 834.0 523.0 834.0C524.9 834.0 526.0 835.7 525.3 837.8C524.7 839.5 521.1 839.3 520.4 837.5Z"/></symbol>
  <filter id="fx-brush" x="-25%" y="-25%" width="150%" height="150%"><feTurbulence type="fractalNoise" baseFrequency=".017" numOctaves="3" seed="2" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="36" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="fx-brush2" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="9" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="16" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="fx-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="4.5" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="fx-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .22  0 0 0 0 .16  0 0 0 0 .1  .55 0 0 0 -.2"/></filter>
  <filter id="fx-relief" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .33 .33 .33 0 0" result="h"/><feGaussianBlur in="h" stdDeviation="3.4" result="b"/><feDiffuseLighting in="b" surfaceScale="4.5" diffuseConstant="1.12" lighting-color="#ffffff"><feDistantLight azimuth="225" elevation="58"/></feDiffuseLighting></filter>
  <filter id="fx-shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="5" dy="12" stdDeviation="9" flood-color="#2a1d12" flood-opacity=".32"/></filter>
  <filter id="fx-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="fx-soft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  </defs></svg>`;

  /* ---------- geometry ---------- */
  function blobPath(cx,cy,r,R,n=9,j=.4,sx=1,sy=1){
    const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+R()*.35;const rr=r*(1-j/2+R()*j);pts.push([cx+Math.cos(a)*rr*sx,cy+Math.sin(a)*rr*sy])}
    let d=`M${r1(pts[0][0])} ${r1(pts[0][1])}`;
    for(let i=0;i<n;i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
      d+=` C${r1(p1[0]+(p2[0]-p0[0])/6)} ${r1(p1[1]+(p2[1]-p0[1])/6)} ${r1(p2[0]-(p3[0]-p1[0])/6)} ${r1(p2[1]-(p3[1]-p1[1])/6)} ${r1(p2[0])} ${r1(p2[1])}`}
    return d+'Z';
  }
  const archPath=(x,y,w,h)=>{const r=w/2;return `M${x} ${y+h}V${y+r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h}Z`};
  const grain=(W,H,o=1)=>`<rect width="${W}" height="${H}" filter="url(#fx-grain)" opacity="${o}"/>`;
  const dims=p=>{const s=400/Math.max(p.w,p.h);return [r1(p.w*s),r1(p.h*s)]};

  /* ---------- painting generators ---------- */
  function blobs(W,H,R,pal,bg='#F1E8DA'){
    let s=`<rect width="${W}" height="${H}" fill="${bg}"/>`;
    s+=`<path d="${blobPath(W*.5,H*.5,Math.max(W,H)*.45,R,10,.3)}" fill="${shade(bg,-.04)}" filter="url(#fx-brush)"/>`;
    const n=5+Math.floor(R()*3);
    for(let i=0;i<n;i++){const c=pal[i%pal.length];const r=Math.min(W,H)*(.16+R()*.2);
      s+=`<path d="${blobPath(W*(.12+R()*.76),H*(.12+R()*.76),r,R,8+Math.floor(R()*4),.5,1+R()*.5,1)}" fill="${c}" opacity="${r1(.82+R()*.16)}" filter="url(#fx-brush)" style="mix-blend-mode:multiply"/>`}
    for(let i=0;i<5;i++){s+=`<path d="${blobPath(W*R(),H*R(),Math.min(W,H)*(.03+R()*.05),R,7,.6)}" fill="${pick(R,pal)}" filter="url(#fx-brush2)" opacity=".9"/>`}
    const y=H*(.3+R()*.4);s+=`<path d="M${W*.08} ${y} C ${W*.35} ${y-H*.25}, ${W*.6} ${y+H*.25}, ${W*.92} ${y-H*.05}" stroke="#2B2420" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round" filter="url(#fx-brush2)"/>`;
    return s+grain(W,H);
  }
  function mosaic(W,H,R,pal,bg='#F3EADC',muted=false){
    const cell=20+R()*6, cols=Math.ceil(W/cell)+1, rows=Math.ceil(H/cell)+1, cw=W/(cols-1), ch=H/(rows-1);
    const g=[];for(let y=0;y<rows;y++){g[y]=[];for(let x=0;x<cols;x++){const ex=(x===0||x===cols-1)?0:(R()-.5)*cw*.7,ey=(y===0||y===rows-1)?0:(R()-.5)*ch*.7;g[y][x]=[x*cw+ex,y*ch+ey]}}
    const centers=[];const nc=4+Math.floor(R()*3);for(let i=0;i<nc;i++)centers.push({x:W*R(),y:H*R(),c:pal[i%pal.length],r:Math.min(W,H)*(.18+R()*.25)});
    const creams=['#EFE3CF','#E8D9C2','#F6EEDF','#E2D0B5'];
    let s=`<rect width="${W}" height="${H}" fill="${bg}"/><g filter="url(#fx-rough)">`;
    for(let y=0;y<rows-1;y++)for(let x=0;x<cols-1;x++){
      const q=[g[y][x],g[y][x+1],g[y+1][x+1],g[y+1][x]];const cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;
      let best=null,bd=1e9;for(const c of centers){const d=Math.hypot(cx-c.x,cy-c.y)/c.r+R()*.35;if(d<bd){bd=d;best=c}}
      let col=bd<1?best.c:pick(R,creams); if(bd<1&&R()<.18)col=shade(col,(R()-.5)*.3); if(muted&&bd<1)col=mix(col,'#EFE3CF',.25);
      const k=.86; const pts=q.map(p=>`${r1(cx+(p[0]-cx)*k)},${r1(cy+(p[1]-cy)*k)}`).join(' ');
      s+=`<polygon points="${pts}" fill="${col}"/>`;
    }
    return s+`</g>`+grain(W,H,.8);
  }
  function fields(W,H,R,pal,bg='#EFE5D6'){
    let s=`<rect width="${W}" height="${H}" fill="${bg}"/>`;const m=W*.08;let y=m;const hs=[.38,.24,.22];
    hs.forEach((h,i)=>{const hh=H*h;s+=`<rect x="${m}" y="${y}" width="${W-m*2}" height="${hh-8}" rx="6" fill="${pal[i]}" filter="url(#fx-brush2)" opacity=".95"/>`;y+=hh});
    s+=`<circle cx="${W*(.25+R()*.5)}" cy="${H*.83}" r="${W*.06}" fill="#2B2420" opacity=".85" filter="url(#fx-brush2)"/>`;
    s+=`<line x1="${m}" y1="${H-m*.7}" x2="${W-m}" y2="${H-m*.7}" stroke="#2B2420" stroke-width="2" opacity=".6"/>`;
    return s+grain(W,H);
  }
  function land(W,H,R,pal){
    const sky1=shade(pal[4]||pal[2],.55), sky2=shade(pal[2],.2);
    let s=`<defs><linearGradient id="ls${Math.floor(R()*1e6)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient></defs>`;
    const gid=s.match(/id="(ls\d+)"/)[1];
    s+=`<rect width="${W}" height="${H}" fill="url(#${gid})"/>`;
    s+=`<circle cx="${W*(.25+R()*.5)}" cy="${H*.32}" r="${Math.min(W,H)*.13}" fill="${pal[2]}" filter="url(#fx-brush2)"/>`;
    const layers=4;for(let i=0;i<layers;i++){const base=H*(.48+i*.13);let d=`M0 ${H} L0 ${base}`;const segs=5;
      for(let k=1;k<=segs;k++){const x=W*k/segs,cy=base+(R()-.5)*H*.22;d+=` Q ${W*(k-.5)/segs} ${cy-H*.12*R()} ${x} ${base+(R()-.5)*H*.08}`}
      d+=` L${W} ${H}Z`;const c=i===layers-1?shade(pal[3]||pal[1],-.25):mix(pal[(i+1)%pal.length],pal[3]||'#3B302A',i*.18);
      s+=`<path d="${d}" fill="${c}" filter="url(#fx-brush2)"/>`}
    return s+grain(W,H);
  }
  function archArt(W,H,R,pal){
    const bg=mix(pal[pal.length-1]||'#F1E8DA','#F4ECE0',.5);
    let s=`<rect width="${W}" height="${H}" fill="${bg}"/>`;
    const aw=W*.48,ah=H*.62,ax=W*(.18+R()*.12),ay=H*.22;
    s+=`<path d="${archPath(ax,ay,aw,ah)}" fill="${pal[0]}" filter="url(#fx-brush2)"/>`;
    s+=`<circle cx="${ax+aw*.95}" cy="${ay+aw*.28}" r="${aw*.26}" fill="${pal[1]}" opacity=".92" style="mix-blend-mode:multiply" filter="url(#fx-brush2)"/>`;
    s+=`<line x1="${W*.82}" y1="${H*.12}" x2="${W*.82}" y2="${H*.9}" stroke="#2B2420" stroke-width="2"/>`;
    for(let i=0;i<3;i++)s+=`<circle cx="${W*.82}" cy="${H*(.3+i*.12)}" r="4" fill="#2B2420"/>`;
    s+=`<rect x="${ax-10}" y="${ay+ah}" width="${aw+20}" height="3" fill="#2B2420" opacity=".7"/>`;
    return s+grain(W,H);
  }
  function callig(W,H,R,p){
    const a=p.art,pal=PALETTES[a.pal];let s='',ink='#1B1512';
    if(a.bg==='mosaic')s+=mosaic(W,H,R,pal,'#F3EADC',true);
    else if(a.bg==='wash')s+=blobs(W,H,R,pal.slice(0,3).map(c=>mix(c,'#F1E8DA',.45)),'#F3ECE3');
    else if(a.bg==='dark'){s+=`<rect width="${W}" height="${H}" fill="#2B2522"/>`+grain(W,H,.6);ink='#D4AE5A'}
    else s+=`<rect width="${W}" height="${H}" fill="#F2EAD9"/><path d="${blobPath(W*.6,H*.4,W*.3,R)}" fill="#E6D6BC" opacity=".5" filter="url(#fx-brush)"/>`+grain(W,H);
    const fs=Math.min(W,H)*.36;const ff=`font-family:'Noto Nastaliq Urdu','Markazi Text Variable',serif`;
    let t='';for(let i=0;i<7;i++){t+=`<text x="${r1(W*(.15+R()*.7))}" y="${r1(H*(.2+R()*.7))}" font-size="${r1(fs*(.4+R()*.5))}" text-anchor="middle" fill="${ink}" opacity="${r1(.1+R()*.22)}" class="cg" transform="rotate(${r1(-14+R()*28)} ${W/2} ${H/2})" style="${ff}">${a.word}</text>`}
    t+=`<text x="${W/2}" y="${H*.56}" font-size="${r1(fs)}" text-anchor="middle" dominant-baseline="middle" fill="${ink}" class="cg" transform="rotate(-6 ${W/2} ${H/2})" style="${ff};font-weight:700">${a.word}</text>`;
    return s+t;
  }
  function relief(W,H,R,p){
    const a=p.art;let sh='';
    if(a.pat==='arches'){const n=4,gap=W*.05,aw=(W-gap*(n+1))/n;for(let row=0;row<2;row++){const ah=H*.38,y=H*.07+row*(ah+H*.08);for(let i=0;i<n;i++){const x=gap+i*(aw+gap);sh+=`<path d="${archPath(x,y,aw,ah)}" fill="none" stroke="#fff" stroke-width="${r1(aw*.13)}"/><path d="${archPath(x+aw*.28,y+ah*.32,aw*.44,ah*.6)}" fill="#bbb"/>`}}}
    else if(a.pat==='waves'){for(let i=0;i<11;i++){const y=H*(.06+i*.088);let d=`M-20 ${y}`;for(let x=0;x<=W+40;x+=W/6)d+=` Q ${x+W/12} ${y+(i%2?1:-1)*H*.05} ${x+W/6} ${y}`;sh+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="${r1(H*.035)}" stroke-linecap="round"/>`}}
    else if(a.pat==='circles'){const n=4,c=W/n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const rr=c*(.18+R()*.22);sh+=`<circle cx="${c*(x+.5)}" cy="${(H/n)*(y+.5)}" r="${r1(rr)}" fill="#fff"/>`}}
    else if(a.pat==='lattice'){const st=W/5;for(let i=-6;i<12;i++){sh+=`<line x1="${i*st}" y1="0" x2="${i*st+H}" y2="${H}" stroke="#fff" stroke-width="10"/><line x1="${i*st}" y1="0" x2="${i*st-H}" y2="${H}" stroke="#fff" stroke-width="10"/>`}for(let y=0;y<=H/st*2+1;y++)for(let x=0;x<=6;x++){sh+=`<circle cx="${x*st+(y%2?st/2:0)}" cy="${y*st/2}" r="${st*.13}" fill="#fff"/>`}}
    else{for(let i=0;i<6;i++)sh+=`<path d="${blobPath(W*R(),H*R(),Math.min(W,H)*.18,R)}" fill="#fff"/>`}
    return `<g filter="url(#fx-relief)"><rect width="${W}" height="${H}" fill="#000"/>${sh}</g><rect width="${W}" height="${H}" fill="${a.tint}" style="mix-blend-mode:multiply"/>`+grain(W,H,.7);
  }

  /* ---------- 3D objects (sculpture / accessory) ---------- */
  function grad(id,c,type='r'){
    return type==='r'
      ?`<radialGradient id="${id}" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="${shade(c,.42)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.45)}"/></radialGradient>`
      :`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(c,.32)}"/><stop offset=".35" stop-color="${shade(c,.08)}"/><stop offset="1" stop-color="${shade(c,-.42)}"/></linearGradient>`;
  }
  const circ=(cx,cy,r)=>`M${cx-r} ${cy}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0Z`;
  const ell=(cx,cy,rx,ry)=>`M${cx-rx} ${cy}a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 ${-rx*2} 0Z`;
  function objBody(p,cx,baseY,hS,uid){
    const a=p.art,R=rng(a.seed);let d='',s='';
    const shadow=(w)=>`<ellipse cx="${cx}" cy="${baseY}" rx="${w*.6}" ry="${w*.09}" fill="#2a1d12" opacity=".35" filter="url(#fx-soft2)"/>`;
    if(a.k==='sculpt'){
      const c=a.mat,gid=`g${uid}`;d+=grad(gid,c);
      if(a.form==='ring'){const Ro=hS*.47,ri=Ro*.42,cy=baseY-Ro-hS*.04;s+=shadow(Ro*1.4)+`<rect x="${cx-Ro*.35}" y="${baseY-hS*.06}" width="${Ro*.7}" height="${hS*.06}" rx="3" fill="${shade(c,-.3)}"/><path d="${circ(cx,cy,Ro)}${circ(cx,cy,ri)}" fill-rule="evenodd" fill="url(#${gid})"/><path d="${circ(cx,cy,ri)}" fill="none" stroke="${shade(c,-.5)}" stroke-width="${hS*.03}" opacity=".5"/>`}
      else if(a.form==='eight'){const r2=hS*.24,r1_=hS*.27;const c1y=baseY-r1_-hS*.05,c2y=c1y-r1_-r2*.55;d+=grad(gid+'b',shade(c,.05));
        s+=shadow(r1_*1.6)+`<rect x="${cx-hS*.12}" y="${baseY-hS*.05}" width="${hS*.24}" height="${hS*.05}" rx="3" fill="${shade(c,-.3)}"/><path d="${ell(cx,c1y,r1_*1.05,r1_)}${ell(cx+r1_*.12,c1y+r1_*.05,r1_*.42,r1_*.5)}" fill-rule="evenodd" fill="url(#${gid})"/><path d="${ell(cx+r2*.15,c2y,r2,r2*1.08)}${ell(cx+r2*.05,c2y-r2*.05,r2*.42,r2*.48)}" fill-rule="evenodd" fill="url(#${gid}b)"/>`}
      else if(a.form==='ovoid'){const rx=hS*.3,ry=hS*.5,cy=baseY-ry;s+=shadow(rx*1.8)+`<path d="${ell(cx,cy,rx,ry)}${ell(cx+rx*.12,cy-ry*.1,rx*.3,ry*.42)}" fill-rule="evenodd" fill="url(#${gid})"/><path d="${ell(cx+rx*.12,cy-ry*.1,rx*.3,ry*.42)}" fill="none" stroke="${shade(c,-.55)}" stroke-width="3" opacity=".6"/>`}
      else if(a.form==='stack'){let y=baseY;s+=shadow(hS*.5);[[.5,.17],[.4,.15],[.3,.13],[.2,.11]].forEach(([w,h],i)=>{const rx=hS*w*.5*(1+R()*.1),ry=hS*h*.5+hS*.03;y-=ry;d+=grad(gid+i,shade(c,(i%2?.06:-.04)));s+=`<path d="${ell(cx+(R()-.5)*8,y,rx,ry)}" fill="url(#${gid+i})"/>`;y-=ry*.82})}
      else{const w=hS*.78,h=hS,x=cx-w/2,y=baseY-h;s+=shadow(w)+`<path d="${archPath(x,y,w,h)} ${archPath(x+w*.24,y+w*.24,w*.52,h-w*.24)}" fill-rule="evenodd" fill="url(#${gid})"/>`}
      s+=`<g opacity=".5" style="mix-blend-mode:multiply">`;for(let i=0;i<40;i++)s+=`<circle cx="${r1(cx+(R()-.5)*hS*.7)}" cy="${r1(baseY-R()*hS)}" r="${r1(.6+R()*1.2)}" fill="${shade(c,-.5)}"/>`;s+='</g>';
    } else {
      const pal=PALETTES[a.pal];
      if(a.k==='vases'){const items=[{w:.32,h:.92,t:'bottle'},{w:.44,h:.62,t:'round'},{w:.26,h:.75,t:'cyl'}];let x=cx-hS*.5;s+=shadow(hS*1.1);
        items.forEach((it,i)=>{const c=pal[i%pal.length],w=hS*it.w,h=hS*it.h,gid=`g${uid}${i}`;d+=grad(gid,c,'l');const xx=x+w/2;let path;
          if(it.t==='bottle')path=`M${xx-w*.14} ${baseY-h} h${w*.28} v${h*.18} C ${xx+w*.6} ${baseY-h*.62}, ${xx+w*.55} ${baseY-h*.05}, ${xx+w*.3} ${baseY} H${xx-w*.3} C ${xx-w*.55} ${baseY-h*.05}, ${xx-w*.6} ${baseY-h*.62}, ${xx-w*.14} ${baseY-h*.82}Z`;
          else if(it.t==='round')path=`M${xx-w*.18} ${baseY-h} h${w*.36} v${h*.1} C ${xx+w*.62} ${baseY-h*.8}, ${xx+w*.62} ${baseY}, ${xx} ${baseY} C ${xx-w*.62} ${baseY}, ${xx-w*.62} ${baseY-h*.8}, ${xx-w*.18} ${baseY-h*.9}Z`;
          else path=`M${xx-w/2} ${baseY-h} h${w} v${h-6} q0 6 -6 6 h${-w+12} q-6 0 -6 -6Z`;
          s+=`<path d="${path}" fill="url(#${gid})"/>`;x+=w+hS*.06});
      } else {const c=pal[0],gid=`g${uid}`;d+=grad(gid,c,'l');const w=hS*1.2,h=hS*.42;let rim=`M${cx-w/2} ${baseY-h}`;for(let i=1;i<=10;i++)rim+=` Q ${cx-w/2+w*(i-.5)/10} ${baseY-h-(i%2?10:-4)} ${cx-w/2+w*i/10} ${baseY-h}`;
        s+=shadow(w)+`<path d="${rim} C ${cx+w*.48} ${baseY-h*.2}, ${cx+w*.2} ${baseY}, ${cx} ${baseY} C ${cx-w*.2} ${baseY}, ${cx-w*.48} ${baseY-h*.2}, ${cx-w/2} ${baseY-h}Z" fill="url(#${gid})"/><path d="${ell(cx,baseY-h,w*.5,h*.14)}" fill="${shade(c,-.25)}" opacity=".6"/>`;
        const c2=pal[1],g2=`g${uid}b`;d+=grad(g2,c2,'l');const w2=hS*.5,h2=hS*.22,cx2=cx+w*.62;s+=`<path d="M${cx2-w2/2} ${baseY-h2} C ${cx2-w2/2} ${baseY}, ${cx2+w2/2} ${baseY}, ${cx2+w2/2} ${baseY-h2}Z" fill="url(#${g2})"/>`}
    }
    return {defs:d,body:s};
  }
  function objectScene(p){
    const W=400,H=460,uid=p.id+'s';const base=H*.64,hS=H*.4;const o=objBody(p,W/2,base,hS,uid);
    return {vb:[W,H],inner:`<defs><linearGradient id="w${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEE5D9"/><stop offset="1" stop-color="#E1D3C1"/></linearGradient>${o.defs}</defs>
      <rect width="${W}" height="${H}" fill="url(#w${uid})"/><ellipse cx="${W*.75}" cy="${H*.25}" rx="${W*.4}" ry="${H*.35}" fill="#FBF4E8" opacity=".5" filter="url(#fx-soft)"/>
      <rect y="${H*.82}" width="${W}" height="${H*.18}" fill="#D3C3AE"/>
      <rect x="${W*.27}" y="${base}" width="${W*.46}" height="${H*.82-base}" fill="#E8DDCF"/><rect x="${W*.27}" y="${base}" width="${W*.46}" height="6" fill="#F4ECE1"/><rect x="${W*.6}" y="${base}" width="${W*.13}" height="${H*.82-base}" fill="#000" opacity=".06"/>
      ${o.body}${grain(W,H,.5)}`};
  }

  /* ---------- public: artwork ---------- */
  function build(p){
    if(cache.has(p.id))return cache.get(p.id);
    const a=p.art,R=rng(a.seed);let out;
    if(a.k==='sculpt'||a.k==='vases'||a.k==='bowls')out=objectScene(p);
    else{const [W,H]=dims(p);let inner;const pal=PALETTES[a.pal];
      switch(a.k){case'blobs':inner=blobs(W,H,R,pal);break;case'mosaic':inner=mosaic(W,H,R,pal);break;case'fields':inner=fields(W,H,R,pal);break;case'land':inner=land(W,H,R,pal);break;case'arch':inner=archArt(W,H,R,pal);break;case'callig':inner=callig(W,H,R,p);break;case'relief':inner=relief(W,H,R,p);break;default:inner=blobs(W,H,R,pal)}
      out={vb:[W,H],inner}}
    cache.set(p.id,out);return out;
  }
  const is3D=p=>!!p.obj;
  /* ---------- real photos ---------- */
  const ph=(src,cls,st='',alt='')=>`<img class="${cls}" src="${src}" alt="${String(alt).replace(/"/g,'&quot;')}" loading="lazy" decoding="async"${st?` style="${st}"`:''}>`;
  /* descriptive alt text: title, category, size and studio, so works can be found in image search */
  const nf=n=>typeof fa==='function'?fa(n):n;
  const tt=x=>typeof IS_EN!=='undefined'&&IS_EN&&typeof T==='function'?T(x):x;
  const altArt=p=>typeof IS_EN!=='undefined'&&IS_EN
    ?`${tt(p.t)}${CATS[p.cat]?', '+tt(CATS[p.cat].t):''}${p.w&&p.h?`, ${p.w} × ${p.h} cm`:''}, Art Studio Soomer`
    :`${p.t}${CATS[p.cat]?'، '+CATS[p.cat].t:''}${p.w&&p.h?'، '+nf(p.w)+' × '+nf(p.h)+' سانتی‌متر':''}، استودیو هنر سومر`;
  const altRoom=(p,s)=>typeof IS_EN!=='undefined'&&IS_EN?`${tt(p.t)} on a ${SPACES[s]?tt(SPACES[s].t).toLowerCase():''} wall`:`${p.t} روی دیوار ${SPACES[s]?SPACES[s].t:''}`.trim();
  function svg(p,cls='art'){
    if(p.img)return p.obj?(p.roomS?ph(p.roomS,cls+' ph-cover','',altArt(p)):ph(p.imgS,cls+' ph-obj','',altArt(p))):ph(p.imgS,cls+' ph-cover','',altArt(p));
    const b=build(p);return U(`<svg class="${cls}" viewBox="0 0 ${b.vb[0]} ${b.vb[1]}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.t}">${b.inner}</svg>`);
  }
  /* artwork on a mat (gallery presentation) */
  function matted(p,frame,big){
    if(p.img)return `<div class="ph-mat${p.obj?' obj':''}${p.cut?' cut':''}">${ph(big?p.img:p.imgS,'ph-art','',altArt(p))}</div>`;
    if(is3D(p))return svg(p);
    const b=build(p),[W,H]=b.vb,pad=Math.max(W,H)*.22,VW=W+pad*2,VH=H+pad*2;const S=Math.max(VW,VH);const ox=(S-W)/2,oy=(S-H)/2;
    const fr=frame&&frame!=='none'?FRAMES.find(f=>f.id===frame):null;const ft=fr?Math.max(W,H)*.035:0;
    return U(`<svg class="art" viewBox="0 0 ${S} ${S*1.15}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.t}"><rect width="${S}" height="${S*1.15}" fill="#EDE3D6"/><ellipse cx="${S*.7}" cy="${S*.2}" rx="${S*.45}" ry="${S*.35}" fill="#F7F0E6" opacity=".7" filter="url(#fx-soft)"/>
      <g filter="url(#fx-shadow)" transform="translate(0 ${S*.075})">${fr?`<rect x="${ox-ft}" y="${oy-ft}" width="${W+ft*2}" height="${H+ft*2}" fill="${fr.c}"/>`:''}<svg x="${ox}" y="${oy}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${b.inner}</svg></g></svg>`);
  }
  /* close-up detail */
  function detail(p){
    if(p.img)return `<div class="ph-detail${p.obj?' obj':''}">${ph(p.img,'',`transform:scale(${p.obj?1.7:2.3});transform-origin:${p.obj?'50% 38%':'46% 42%'}`,(typeof IS_EN!=='undefined'&&IS_EN?'Close-up of '+tt(p.t):'نمای نزدیک '+p.t))}</div>`;
    const b=build(p),[W,H]=b.vb;const s=.38;const x=W*(.3),y=H*(.25);
    return U(`<svg class="art" viewBox="${x} ${y} ${W*s} ${W*s}" preserveAspectRatio="xMidYMid slice">${b.inner}</svg>`);
  }

  /* ---------- rooms ---------- */
  const ROOM = {
    home:{wall:'#E9DFD2',floor:'#CDB9A0'}, office:{wall:'#E5E1DA',floor:'#B7A895'},
    cafe:{wall:'#E6CDB6',floor:'#9E7E63'}, hotel:{wall:'#ECE2D3',floor:'#D9CDBD'}
  };
  const K=1.55; // px per cm
  function placement(p,space){
    if(is3D(p)){const hS=Math.max(70,Math.min(190,Math.max(p.h,p.w)*2.4));return {x:600,y:330-hS/2,hS,obj:true}}
    let w=p.w*K,h=p.h*K;const sc=Math.min(1,430/w,250/h);w*=sc;h*=sc;const cy=Math.min(205,space==='home'?318-h/2:300-h/2);
    return {x:400,y:Math.max(40+h/2,cy),w,h};
  }
  function furniture(space,shift){
    const t=`transform="translate(${shift} 0)"`;
    if(space==='home')return `<g ${t}><rect x="232" y="318" width="336" height="64" rx="22" fill="#EFE7DB"/><rect x="214" y="352" width="372" height="62" rx="20" fill="#E5DACB"/><rect x="200" y="338" width="44" height="82" rx="18" fill="#EDE4D7"/><rect x="556" y="338" width="44" height="82" rx="18" fill="#EDE4D7"/><rect x="262" y="330" width="70" height="46" rx="14" fill="#E4503D" transform="rotate(-6 297 353)"/><rect x="470" y="330" width="66" height="44" rx="14" fill="#7068DD" transform="rotate(5 503 352)"/><rect x="230" y="414" width="8" height="18" fill="#6B5644"/><rect x="562" y="414" width="8" height="18" fill="#6B5644"/>
      <circle cx="660" cy="392" r="26" fill="#D8C7AF"/><rect x="656" y="392" width="8" height="40" fill="#A88B6C"/><path d="M705 432h50l-6-46h-38z" fill="#B8754E"/><g fill="#6E7F58"><path d="M730 388c-30-40-10-90 0-110 8 30 22 70 0 110z"/><path d="M728 390c-40-20-60-60-56-84 22 14 52 40 56 84z"/><path d="M732 390c34-24 44-64 40-90-18 18-40 50-40 90z"/></g></g>`;
    if(space==='office')return `<g ${t}><rect x="200" y="356" width="400" height="12" rx="3" fill="#3B302A"/><rect x="220" y="368" width="10" height="64" fill="#3B302A"/><rect x="570" y="368" width="10" height="64" fill="#3B302A"/><rect x="300" y="318" width="90" height="38" rx="4" fill="#2B2522"/><rect x="341" y="356" width="8" height="2" fill="#2B2522"/>
      <path d="M440 390h70v-60a8 8 0 0 0-8-8h-54a8 8 0 0 0-8 8z" fill="#5B50CC"/><rect x="448" y="390" width="54" height="14" rx="4" fill="#4A41A8"/><rect x="472" y="404" width="6" height="26" fill="#2B2522"/>
      <rect x="640" y="250" width="110" height="182" fill="#D8CDBF"/><g fill="#C9BBA8"><rect x="640" y="300" width="110" height="5"/><rect x="640" y="350" width="110" height="5"/></g><rect x="652" y="268" width="10" height="32" fill="#E4503D"/><rect x="664" y="272" width="8" height="28" fill="#3B302A"/><rect x="674" y="266" width="12" height="34" fill="#FCCB76"/><circle cx="720" cy="335" r="14" fill="#7068DD"/></g>`;
    if(space==='cafe')return `<g ${t}><line x1="290" y1="0" x2="290" y2="70" stroke="#3B302A" stroke-width="2"/><path d="M262 92a28 22 0 0 1 56 0z" fill="#E4503D"/><line x1="510" y1="0" x2="510" y2="90" stroke="#3B302A" stroke-width="2"/><path d="M482 112a28 22 0 0 1 56 0z" fill="#FCCB76"/>
      <ellipse cx="400" cy="378" rx="70" ry="10" fill="#3B302A"/><rect x="396" y="378" width="8" height="54" fill="#3B302A"/><ellipse cx="400" cy="432" rx="26" ry="4" fill="#3B302A"/>
      <g fill="none" stroke="#5A3E2B" stroke-width="5"><path d="M280 432v-58h46v58M280 374c0-30 46-30 46 0"/><path d="M474 432v-58h46v58M474 374c0-30 46-30 46 0"/></g><rect x="276" y="396" width="54" height="7" rx="3" fill="#5A3E2B"/><rect x="470" y="396" width="54" height="7" rx="3" fill="#5A3E2B"/>
      <path d="M660 432h44l-5-40h-34z" fill="#7068DD"/><g fill="#6E7F58"><path d="M682 394c-26-34-8-78 0-96 8 26 20 62 0 96z"/><path d="M680 396c-34-18-50-50-46-70 18 12 42 34 46 70z"/></g></g>`;
    return `<g ${t}><path d="M90 430V170a90 90 0 0 1 180 0v260z" fill="#E2D4C1"/><path d="M110 430V176a70 70 0 0 1 140 0v254z" fill="#F4EBDD"/><g fill="#6E7F58"><path d="M180 420c-40-60-20-150 0-190 18 50 36 120 0 190z"/><path d="M176 422c-56-36-84-100-76-140 30 26 72 70 76 140z"/><path d="M184 422c50-40 70-104 62-144-26 28-62 80-62 144z"/></g><path d="M150 432h60l-8-26h-44z" fill="#3B302A"/>
      <rect x="300" y="388" width="250" height="24" rx="10" fill="#C9B79F"/><rect x="310" y="412" width="12" height="20" fill="#3B302A"/><rect x="528" y="412" width="12" height="20" fill="#3B302A"/><rect x="330" y="372" width="56" height="22" rx="8" fill="#FCCB76"/></g>`;
  }
  function room(p,space='home',opts={}){
    if(p.mocks){const src=p.mocks[space]||p.room;return ph(opts.big||src!==p.room?src:p.roomS,'art ph-cover','',altRoom(p,p.mocks[space]?space:p.spaces[0]))}
    if(p.room&&!(opts.gen&&!p.obj))return ph(opts.big?p.room:p.roomS,'art ph-cover','',altRoom(p,space));
    const key=`${p.id}|${space}|${opts.frame||''}|${opts.big?1:0}`;if(cache.has(key))return U(cache.get(key));
    const rm=ROOM[space]||ROOM.home,pl=placement(p,space),u=('r'+p.id+space+(opts.frame||'')).replace(/\W/g,'');
    let art='';
    if(pl.obj){const o=objBody(p,pl.x,330,pl.hS,u);art=`<defs>${o.defs}</defs><rect x="540" y="330" width="120" height="102" fill="#E8DDCF"/><rect x="540" y="330" width="120" height="5" fill="#F6EFE5"/><rect x="625" y="330" width="35" height="102" fill="#000" opacity=".07"/>${o.body}`}
    else{const b=p.img?null:build(p);const x=pl.x-pl.w/2,y=pl.y-pl.h/2;const fr=opts.frame&&opts.frame!=='none'?FRAMES.find(f=>f.id===opts.frame):null;const ft=fr?6:0;
      art=`<g filter="url(#fx-shadow)">${fr?`<rect x="${x-ft}" y="${y-ft}" width="${pl.w+ft*2}" height="${pl.h+ft*2}" fill="${fr.c}"/>`:''}${b?`<svg x="${x}" y="${y}" width="${pl.w}" height="${pl.h}" viewBox="0 0 ${b.vb[0]} ${b.vb[1]}" preserveAspectRatio="none">${b.inner}</svg>`:`<image href="${opts.big?p.img:p.imgS}" x="${x}" y="${y}" width="${pl.w}" height="${pl.h}" preserveAspectRatio="xMidYMid slice"/>`}</g>`}
    const out=`<svg class="art" viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.t} در فضای ${SPACES[space].t}">
      <defs><linearGradient id="lw${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".05"/></linearGradient></defs>
      <rect width="800" height="560" fill="${rm.wall}"/><rect width="800" height="432" fill="url(#lw${u})"/><rect y="428" width="800" height="6" fill="${shade(rm.wall,.25)}"/>
      <rect y="432" width="800" height="128" fill="${rm.floor}"/>${space==='hotel'?'<g stroke="#C7B9A7" stroke-width="1.5"><line x1="0" y1="480" x2="800" y2="480"/><line x1="200" y1="432" x2="120" y2="560"/><line x1="600" y1="432" x2="680" y2="560"/></g>':''}
      <path d="M0 432 L170 432 L330 560 L0 560Z" fill="#fff" opacity=".12"/>
      ${furniture(space,pl.obj?-110:0)}${art}${grain(800,560,.45)}</svg>`;
    cache.set(key,out);return U(out);
  }

  /* ---------- scale comparison ---------- */
  function scale(p){
    const k=1.05,floor=230,W=640;const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
    const person=`<g fill="#B9AA97"><circle cx="560" cy="${floor-170*k+11}" r="11"/><path d="M546 ${floor-170*k+26}h28a8 8 0 0 1 8 8v62h-8v86h-11v-82h-6v82h-11v-86h-8v-62a8 8 0 0 1 8-8z"/></g><text x="560" y="${floor+18}" text-anchor="middle" font-size="11" fill="#6B6158">${fa(170)} سانتی‌متر</text>`;
    let obj;
    if(is3D(p)){const pw=60*k,ph=90*k,x=300-pw/2;const w=p.w*k,h=p.h*k;obj=`<rect x="${x}" y="${floor-ph}" width="${pw}" height="${ph}" fill="#E2D6C6"/><rect x="${300-w/2}" y="${floor-ph-h}" width="${w}" height="${h}" rx="6" fill="#7068DD" opacity=".85"/><text x="300" y="${floor-ph-h-8}" text-anchor="middle" font-size="12" font-weight="700" fill="#1F1A17">${fa(p.h)} × ${fa(p.w)}</text>`}
    else{const w=p.w*k,h=p.h*k,cy=floor-150*k,x=300-w/2,y=cy-h/2;obj=`<line x1="${x}" y1="${y-12}" x2="${x+w}" y2="${y-12}" stroke="#1F1A17"/><text x="300" y="${y-18}" text-anchor="middle" font-size="12" font-weight="700" fill="#1F1A17">${fa(p.w)} سانتی‌متر</text><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#E4503D" opacity=".88"/><text x="${x-8}" y="${cy}" text-anchor="end" font-size="12" font-weight="700" fill="#1F1A17">${fa(p.h)}</text><rect x="${300-110*k}" y="${floor-45*k}" width="${220*k}" height="${45*k}" rx="10" fill="#E2D6C6"/>`}
    return `<svg viewBox="0 0 ${W} ${floor+28}" style="direction:ltr" role="img" aria-label="مقایسه‌ی ابعاد اثر با قد انسان"><line x1="0" y1="${floor}" x2="${W}" y2="${floor}" stroke="#CDBBA4" stroke-width="2"/>${obj}${person}</svg>`;
  }

  /* ---------- logo ---------- */
  /* brand mark & lockup (traced from the official logo; symbols live in DEFS) */
  function logo(){return `<svg class="lg lg-mark" viewBox="0 0 885 512" aria-hidden="true"><use href="#lg-mark" width="885" height="512"/></svg>`}
  function wordmark(en=IS_EN){return en?`<svg class="lg lg-word en" viewBox="0 0 874 54" aria-hidden="true"><use href="#lg-en" width="874" height="54"/></svg>`:`<svg class="lg lg-word" viewBox="0 0 876 106" aria-hidden="true"><use href="#lg-fa" width="876" height="106"/></svg>`}
  function lockup(mono=false){return `<svg class="lg lg-full${mono?' mono':''}" viewBox="95 205 885 680" role="img" aria-label="استودیو هنر سومر"><use class="m" href="#lg-mark" x="95" y="210" width="885" height="512"/><use class="f" href="#lg-fa" x="98" y="714" width="876" height="106"/><use class="e" href="#lg-en" x="104" y="826" width="874" height="54"/></svg>`}
  function decoBlob(seed,color,size=300,animate=false){
    const ds=[0,1,2].map(k=>blobPath(size/2,size/2,size*.38,rng(seed+k*101),9,.45));
    const an=animate&&!REDUCED?`<animate attributeName="d" dur="${14+seed%6}s" repeatCount="indefinite" values="${ds[0]};${ds[1]};${ds[2]};${ds[0]}" calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/>`:'';
    return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><path d="${ds[0]}" fill="${color}" filter="url(#fx-brush)">${an}</path></svg>`}
  /* 3D object alone (transparent background) for the exhibition wall */
  function object(p){
    if(p.img)return ph(p.imgS,'art ph-obj');
    const k=p.art.k,W=k==='sculpt'?320:440,H=380,hS=k==='bowls'?H*.42:k==='vases'?H*.72:H*.8,cx=k==='bowls'?W*.4:k==='vases'?W*.47:W/2;
    const o=objBody(p,cx,H-8,hS,p.id+'ob');
    return U(`<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${p.t}"><defs>${o.defs}</defs>${o.body}</svg>`);
  }
  /* artwork on a dark gallery wall under a spotlight */
  function gallery(p,frame){
    const u=('gl'+p.id+(frame||'')).replace(/\W/g,''),W=800,H=800,floor=690;let art,top,aw;
    if(is3D(p)){const hS=Math.min(300,Math.max(150,Math.max(p.h,p.w)*4));const o=objBody(p,400,520,hS,u);aw=hS;top=520-hS;
      art=`<defs>${o.defs}</defs><rect x="310" y="520" width="180" height="${floor-520}" fill="#2E2824"/><rect x="310" y="520" width="180" height="5" fill="#3E3630"/><rect x="450" y="520" width="40" height="${floor-520}" fill="#000" opacity=".25"/>${o.body}`}
    else{const b=p.img?null:build(p);let w=p.w*3.4,h=p.h*3.4;const sc=Math.min(1,460/w,400/h);w*=sc;h*=sc;const x=400-w/2,y=360-h/2;aw=w;top=y;
      const fr=frame&&frame!=='none'?FRAMES.find(f=>f.id===frame):null,ft=fr?9:0;
      art=`<g filter="url(#fx-shadow)">${fr?`<rect x="${x-ft}" y="${y-ft}" width="${w+ft*2}" height="${h+ft*2}" fill="${fr.c}"/>`:''}${b?`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${b.vb[0]} ${b.vb[1]}" preserveAspectRatio="none">${b.inner}</svg>`:`<image href="${p.img}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>`}</g>
        <g style="direction:rtl"><rect x="${x+w+28}" y="${y+h-58}" width="120" height="58" rx="3" fill="#EDE3D6"/><text x="${x+w+138}" y="${y+h-34}" font-size="12" font-weight="700" fill="#1F1A17" text-anchor="start" style="font-family:'Vazirmatn Variable',Tahoma">${(t=>t.length>(IS_EN?22:18)?t.slice(0,IS_EN?21:17)+'…':t)(T(p.t))}</text><text x="${x+w+138}" y="${y+h-14}" font-size="10" fill="#6B6158" text-anchor="start" style="font-family:'Vazirmatn Variable',Tahoma">${String(p.w).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])} × ${String(p.h).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])} سانتی‌متر</text></g>`}
    const out=`<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.t} روی دیوار گالری">
      <defs><linearGradient id="gw${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B2521"/><stop offset="1" stop-color="#1A1613"/></linearGradient>
      <linearGradient id="gc${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEBCB" stop-opacity=".42"/><stop offset="1" stop-color="#FFEBCB" stop-opacity="0"/></linearGradient>
      <radialGradient id="gp${u}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE6C2" stop-opacity=".3"/><stop offset="1" stop-color="#FFE6C2" stop-opacity="0"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#gw${u})"/><rect y="${floor}" width="${W}" height="${H-floor}" fill="#110E0C"/><rect y="${floor}" width="${W}" height="2" fill="#3A322C"/>
      <rect x="380" y="0" width="40" height="14" rx="3" fill="#0E0B09"/><circle cx="400" cy="18" r="5" fill="#FFE9C8" class="bulb"/>
      <g class="cone"><path d="M392 20 L408 20 L${400+aw*.9} ${floor} L${400-aw*.9} ${floor}Z" fill="url(#gc${u})"/><ellipse cx="400" cy="${top+aw*.35}" rx="${aw*.95}" ry="${aw*.8}" fill="url(#gp${u})"/><ellipse cx="400" cy="${floor+30}" rx="${aw*.8}" ry="26" fill="#FFE6C2" opacity=".07"/></g>
      ${art}${grain(W,H,.35)}</svg>`;
    return U(out);
  }

  return {DEFS,svg,matted,detail,room,placement,scale,logo,wordmark,lockup,decoBlob,object,gallery,is3D,build};
})();
