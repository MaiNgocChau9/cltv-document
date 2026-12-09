(function(){
  function cells(vals, on, done, sub){
    on = on || []; done = done || [];
    return vals.map(function(v, i){
      var c = 'c' + (on.indexOf(i) > -1 ? ' on' : '') + (done.indexOf(i) > -1 && on.indexOf(i) < 0 ? ' done' : '');
      var s = sub ? '<span class="csub">' + sub[i] + '</span>' : '';
      return '<span class="' + c + '">' + v + s + '</span>';
    }).join('');
  }
  function tnode(label, val, cls){
    return '<span class="tnode ' + (cls || '') + '"><b>' + label + '</b> = ' + val + '</span>';
  }
  function line(txt){ return '<div class="sim-line">' + txt + '</div>'; }
  function segTree(n, state){
    var W = 92, LH = 78, nodes = [], maxD = 0;
    (function collect(l, r, d, pk){
      var key = l + '_' + r;
      nodes.push({l:l, r:r, d:d, key:key, pk:pk});
      if (d > maxD) maxD = d;
      if (l < r){
        var mid = (l + r) >> 1;
        collect(l, mid, d + 1, key);
        collect(mid + 1, r, d + 1, key);
      }
    })(1, n, 0, null);
    function cx(nd){ return (((nd.l - 1) + (nd.r - 1)) / 2) * W + W / 2; }
    function ty(nd){ return nd.d * LH; }
    var byKey = {};
    nodes.forEach(function(nd){ byKey[nd.key] = nd; });
    var lines = '';
    nodes.forEach(function(nd){
      if (!nd.pk) return;
      var p = byKey[nd.pk];
      lines += '<line x1="' + cx(p) + '" y1="' + (ty(p) + 46) + '" x2="' + cx(nd) + '" y2="' + ty(nd) + '" stroke="#a39a7d" stroke-width="1.5"/>';
    });
    var boxes = nodes.map(function(nd){
      var s = state[nd.key] || {};
      var badge = s.lz ? '<span class="seg-lz">lazy +' + s.lz + '</span>' : '';
      return '<div class="seg-node ' + (s.cls || '') + '" style="left:' + cx(nd) + 'px;top:' + ty(nd) + 'px">' +
             '<span class="seg-lab">[' + nd.l + ',' + nd.r + ']</span>' +
             '<span class="seg-val">' + s.v + '</span>' + badge + '</div>';
    }).join('');
    var w = n * W, h = (maxD + 1) * LH;
    return '<div class="sim-tree-wrap"><div class="sim-tree" style="width:' + w + 'px;height:' + h + 'px">' +
           '<svg width="' + w + '" height="' + h + '">' + lines + '</svg>' + boxes + '</div></div>';
  }

  var SIMS = {

  prefix: function(){
    var a = [3,1,4,1,5], pre = [0,0,0,0,0,0], steps = [];
    function render(upto, q){
      var p = pre.slice();
      return '<div class="sim-lbl">a =</div>' + cells(a, q ? [1,2,3] : [], []) +
             '<div class="sim-lbl" style="margin-top:8px">pre =</div>' +
             cells(p, upto >= 0 ? [upto] : [], upto > 0 ? [] : []);
    }
    steps.push({html: render(-1), msg: 'Mảng <code>a</code> và mảng tiền tố <code>pre</code> (pre[0] = 0). Ta tính lần lượt từng pre[i].'});
    for (var i = 1; i <= 5; i++){
      pre[i] = pre[i-1] + a[i-1];
      steps.push({html: render(i), msg: '<code>pre[' + i + '] = pre[' + (i-1) + '] + a[' + i + '] = ' + pre[i-1] + ' + ' + a[i-1] + ' = <b>' + pre[i] + '</b>'});
    }
    steps.push({html: render(-1, true), msg: 'Hỏi tổng [2..4]: <code>pre[4] - pre[1] = 9 - 3 = <b>6</b></code> (= 1+4+1). Một phép trừ, không cộng lại từ đầu.'});
    return steps;
  },

  backtrack: function(){
    var steps = [{html: '', msg: '<code>doit()</code> bắt đầu với path rỗng, used trống. Mỗi bước: chọn một số chưa dùng → đệ quy → bỏ chọn.'}];
    var path = [], used = {}, stop = false;
    function snap(msg){
      var u = [0,0,0,0].map(function(_, i){ return used[i+1] ? 1 : 0; });
      steps.push({html: '<div class="sim-lbl">path =</div>' + cells(path.length ? path : ['·'], [], []) +
                        '<div class="sim-lbl" style="margin-top:6px">used[1..4] =</div>' + cells(u, [], []), msg: msg});
      if (steps.length >= 18) stop = true;
    }
    snap('Chưa chọn gì. Thử ứng viên đầu tiên.');
    function doit(){
      if (stop) return;
      if (path.length === 3){
        snap('Đủ 3 phần tử: xuất <b>[' + path.join(', ') + ']</b>, quay lui tìm cách khác.');
        return;
      }
      for (var i = 1; i <= 4 && !stop; i++){
        if (used[i]) continue;
        path.push(i); used[i] = 1;
        snap('Chọn ' + i + ' → path = [' + path.join(', ') + ']');
        doit();
        path.pop(); used[i] = 0;
        snap('Quay lui: bỏ ' + i + ', thử số tiếp theo.');
      }
    }
    doit();
    steps.push({html: steps[steps.length-1].html, msg: 'Mô phỏng cắt ngắn (thực tế liệt kê đủ P(4,3) = 24 hoán vị). Điểm mấu chốt: <b>đặt used[i]=1 trước đệ quy, used[i]=0 sau đệ quy</b>.'});
    return steps;
  },

  bfs: function(){
    var edges = 'Cạnh: 1-2, 1-3, 2-4, 3-4, 4-5, 3-6';
    function render(visited, queue, cur){
      var chips = [1,2,3,4,5,6].map(function(v){
        var c = 'c' + (v === cur ? ' on' : (visited.indexOf(v) > -1 ? ' done' : ''));
        return '<span class="' + c + '">' + v + '</span>';
      }).join('');
      return '<div class="sim-lbl">Đỉnh (đậm = đang pop, cũ = đã thăm):</div>' + chips +
             line('queue = [' + queue.join(', ') + '] &nbsp; thứ tự thăm: ' + visited.join(' → ')) +
             line('<span class="sim-lbl">' + edges + '</span>');
    }
    return [
      {html: render([1],[1],1), msg: 'Push 1, đánh dấu visited <b>ngay khi push</b>.'},
      {html: render([1,2,3],[2,3],1), msg: 'Pop 1: hàng xóm 2, 3 chưa thăm → push cả hai.'},
      {html: render([1,2,3,4],[3,4],2), msg: 'Pop 2: kề 4 chưa thăm → push 4. (1 đã thăm, bỏ qua)'},
      {html: render([1,2,3,4,6],[4,6],3), msg: 'Pop 3: kề 4 đã thăm, kề 6 chưa → push 6.'},
      {html: render([1,2,3,4,6,5],[6,5],4), msg: 'Pop 4: kề 5 chưa thăm → push 5.'},
      {html: render([1,2,3,4,6,5],[5],6), msg: 'Pop 6: hàng xóm đã thăm hết.'},
      {html: render([1,2,3,4,6,5],[],5), msg: 'Queue rỗng: duyệt xong. Thứ tự BFS = 1,2,3,4,6,5.'}
    ];
  },

  dijkstra: function(){
    function render(dist, pq, cur){
      var chips = dist.map(function(v, i){
        return '<span class="c' + (i+1 === cur ? ' on' : (v < 1e9 ? ' done' : '')) + '">' + (v >= 1e9 ? '∞' : v) + '</span>';
      }).join('');
      return '<div class="sim-lbl">dist[1..5] (đậm = đỉnh đang chốt):</div>' + chips +
             line('pq = ' + pq);
    }
    var I = 1e9;
    return [
      {html: render([0,I,I,I,I],'[(0,1)]',0), msg: 'Khởi tạo dist = ∞, dist[1] = 0, push (0,1).'},
      {html: render([0,2,5,I,I],'[(2,2),(5,3)]',1), msg: 'Pop (0,1): nới lỏng 1→2 (dist=2), 1→3 (dist=5).'},
      {html: render([0,2,3,5,I],'[(3,3),(5,3),(5,4)]',2), msg: 'Pop (2,2): 2→3 rẻ hơn (2+1=3 &lt; 5) cập nhật; 2→4 = 5.'},
      {html: render([0,2,3,4,7],'[(4,4),(5,3),(5,4),(7,5)]',3), msg: 'Pop (3,3): 3→4 = 4, 3→5 = 7.'},
      {html: render([0,2,3,4,6],'[(5,3),(5,4),(6,5),(7,5)]',4), msg: 'Pop (4,4): 4→5 = 6 &lt; 7, cập nhật.'},
      {html: render([0,2,3,4,6],'[(5,3),(5,4),(7,5)]',5), msg: 'Pop (6,5): xong. dist cuối = [0,2,3,4,6]. Các mẫu cũ (5,3) khi pop sẽ bị bỏ qua vì d &gt; dist.'}
    ];
  },

  dsu: function(){
    function render(par, hi){
      return '<div class="sim-lbl">par[1..6] (đậm = vừa thay đổi):</div>' + cells(par, hi || [], []);
    }
    return [
      {html: render([1,2,3,4,5,6]), msg: 'Khởi tạo: par[i] = i — mỗi phần tử là nhóm riêng.'},
      {html: render([2,2,3,4,5,6],[0]), msg: 'unite(1,2): root(1)=1, root(2)=2 → par[1] = 2.'},
      {html: render([2,3,3,4,5,6],[1]), msg: 'unite(2,3): root(2)=2, root(3)=3 → par[2] = 3. Chuỗi: 1→2→3.'},
      {html: render([2,3,3,5,5,6],[3]), msg: 'unite(4,5): par[4] = 5.'},
      {html: render([2,3,3,5,5,6]), msg: 'root(1) đi 1→2→3, trả 3. root(3) = 3 → cùng nhóm.'},
      {html: render([2,3,5,5,5,6],[2]), msg: 'unite(3,4): root(3)=3, root(4)=5 → par[3] = 5. Chuỗi: 1→2→3→5.'},
      {html: render([5,5,5,5,5,6],[0,1]), msg: 'root(1) lần này nén đường: par[1] và par[2] trỏ thẳng về 5. Từ nay find(1) chỉ 1 bước.'}
    ];
  },

  topo: function(){
    function render(indeg, q, order){
      return '<div class="sim-lbl">indeg[1..6] =</div>' + cells(indeg, [], []) +
             line('queue = [' + q.join(', ') + ']') +
             line('order = [' + order.join(', ') + ']');
    }
    return [
      {html: render([0,0,2,1,1,2],[1,2],[]), msg: 'Cạnh: 1→3, 2→3, 3→4, 3→5, 4→6, 5→6. Đỉnh bậc vào 0: 1, 2.'},
      {html: render([0,0,1,1,1,2],[2],[1]), msg: 'Pop 1: giảm bậc vào của 3 (2→1).'},
      {html: render([0,0,0,1,1,2],[3],[1,2]), msg: 'Pop 2: 3 còn 0 → push 3.'},
      {html: render([0,0,0,0,0,2],[4,5],[1,2,3]), msg: 'Pop 3: 4 và 5 cùng về 0 → push 4, 5.'},
      {html: render([0,0,0,0,0,1],[5],[1,2,3,4]), msg: 'Pop 4: 6 còn 1 (chờ 5).'},
      {html: render([0,0,0,0,0,0],[6],[1,2,3,4,5]), msg: 'Pop 5: 6 về 0 → push 6.'},
      {html: render([0,0,0,0,0,0],[],[1,2,3,4,5,6]), msg: 'Xong: thứ tự topo hợp lệ 1,2,3,4,5,6 (mọi cạnh đều đi xuôi).'}
    ];
  },

  bit: function(){
    var a = [2,1,0,3,0,4,0,1], bit = [2,3,0,6,0,4,0,11];
    function render(av, bv, onA, onB, msg){
      return {html: '<div class="sim-lbl">a =</div>' + cells(av, onA || [], []) +
                    '<div class="sim-lbl" style="margin-top:6px">bit =</div>' + cells(bv, onB || [], []), msg: msg};
    }
    var a2 = a.slice(), b2 = bit.slice();
    var steps = [render(a, bit, [], [], 'Trạng thái ban đầu. bit[4] = tổng a[1..4] = 6; bit[6] = a[5..6] = 4; bit[8] = tổng cả mảng = 11.')];
    a2[4] += 6; b2[4] += 6;
    steps.push(render(a2, b2, [4], [4], 'update(5, +6): i=5, i &amp; -i = 1 → bit[5] += 6 (=6).'));
    b2[5] += 6;
    steps.push(render(a2, b2, [4], [5], 'i = 5+1 = 6, i &amp; -i = 2 → bit[6] += 6 (=10).'));
    b2[7] += 6;
    steps.push(render(a2, b2, [4], [7], 'i = 6+2 = 8 → bit[8] += 6 (=17). i = 8+8 vượt n, dừng.'));
    steps.push(render(a2, b2, [], [5], 'query(6): i=6, cộng bit[6] = 10. i -= 6&amp;-6 (=2) → i=4.'));
    steps.push(render(a2, b2, [], [3], 'Cộng bit[4] = 6 → tổng 16. i = 4-4 = 0, dừng.'));
    steps.push(render(a2, b2, [0,1,2,3,4,5], [], 'Kiểm chứng: a[1..6] = 2+1+0+3+6+4 = <b>16</b> ✓. Chỉ cần 2 ô BIT cho tiền tố 6.'));
    return steps;
  },

  segtree: function(){
    var V = {'1_4':15,'1_2':7,'3_4':8,'1_1':5,'2_2':2,'3_3':7,'4_4':1};
    function snap(clsMap, msg){
      var st = {};
      Object.keys(V).forEach(function(k){ st[k] = {v: V[k], cls: clsMap[k] || ''}; });
      return {html: segTree(4, st), msg: msg};
    }
    return [
      snap({}, 'Cây đoạn của a = [5,2,7,1]: mỗi nút ghi đoạn nó phủ ở trên và tổng của đoạn ở dưới. Nút cha nối xuống hai con là hai nửa của đoạn cha.'),
      snap({'1_4':'on'}, 'query(1,1,4, 2,3): gốc [1,4] bị cắt một phần (đoạn cần hỏi chỉ là [2,3]) → đi xuống hai con.'),
      snap({'1_2':'on'}, 'Nút [1,2] cũng bị cắt một phần → đi xuống hai lá của nó.'),
      snap({'1_2':'on','1_1':'out','2_2':'done'}, 'Lá [1,1] ngoài đoạn → đóng góp 0. Lá [2,2] nằm gọn trong [2,3] → lấy thẳng 2.'),
      snap({'3_4':'on','1_1':'out','2_2':'done'}, 'Nút [3,4] bị cắt một phần → đi xuống hai lá.'),
      snap({'1_1':'out','2_2':'done','3_3':'done','4_4':'out'}, 'Lá [3,3] nằm trong đoạn → lấy 7. Lá [4,4] ngoài đoạn.'),
      snap({'1_1':'out','2_2':'done','3_3':'done','4_4':'out'}, 'Tổng = 2 + 7 = <b>9</b>. Chỉ đi qua vài nút trên đường xuống lá, không quét cả mảng.')
    ];
  },

  lazy: function(){
    function st(vals, cls, lz){
      var o = {};
      Object.keys(vals).forEach(function(k){ o[k] = {v: vals[k], cls: (cls && cls[k]) || '', lz: (lz && lz[k]) || 0}; });
      return o;
    }
    var V0 = {'1_5':15,'1_3':6,'4_5':9,'1_1':1,'2_3':5,'4_4':4,'5_5':5};
    return [
      {html: segTree(5, st(V0)), msg: 'a = [1,2,3,4,5]. Mỗi nút: đoạn ở trên, tổng tree ở dưới. Chưa có nợ lazy ở nút nào.'},
      {html: segTree(5, st(V0, {'1_5':'on'})), msg: 'Gọi <code>update(1,1,5, 2,4, 10)</code>: gốc [1,5] bị cắt một phần → đi xuống hai con (push ở gốc không có gì để đẩy).'},
      {html: segTree(5, st({'1_5':15,'1_3':26,'4_5':9,'1_1':1,'2_3':25,'4_4':4,'5_5':5},
                          {'1_3':'on','2_3':'done','1_1':'out'}, {'2_3':10})),
       msg: 'Con trái [1,3] bị cắt → xuống lá [1,1] (ngoài đoạn) và nút [2,3] (<b>phủ kín → ghi nợ lazy +10 ngay tại nút này, dừng đệ quy</b>). tree của [2,3] thành 5 + 10×2 = 25; quay lên, [1,3] gộp lại thành 26. Hai lá 2,3 bên dưới chưa bị chạm.'},
      {html: segTree(5, st({'1_5':15,'1_3':26,'4_5':19,'1_1':1,'2_3':25,'4_4':14,'5_5':5},
                          {'4_5':'done','4_4':'done','5_5':'out','2_3':'done'}, {'2_3':10,'4_4':10})),
       msg: 'Con phải [4,5] bị cắt → lá [4,4] phủ kín (ghi nợ +10, tree = 14), lá [5,5] ngoài đoạn. [4,5] gộp lại thành 19. Gốc lúc này vẫn mang giá trị cũ 15 — chưa gộp lượt cuối.'},
      {html: segTree(5, st({'1_5':45,'1_3':26,'4_5':19,'1_1':1,'2_3':25,'4_4':14,'5_5':5},
                          {'1_5':'done','2_3':'done','4_4':'done'}, {'2_3':10,'4_4':10})),
       msg: 'Quay lên gộp lần cuối: gốc = 26 + 19 = <b>45</b> (= tổng mảng mới [1,12,13,14,5] ✓). Nợ lazy nằm ở hai nút <b>[2,3]</b> và <b>[4,4]</b> (thẻ vàng dưới giá trị).'},
      {html: segTree(5, st({'1_5':45,'1_3':26,'4_5':19,'1_1':1,'2_3':25,'4_4':14,'5_5':5},
                          {'1_5':'on','1_3':'on','4_5':'on','2_3':'done','4_4':'done','1_1':'out','5_5':'out'}, {'2_3':10,'4_4':10})),
       msg: 'Query [2..4]: gốc và hai nút [1,3], [4,5] bị cắt nên đi xuống; nút [2,3] phủ kín → lấy thẳng 25, lá [4,4] lấy 14. Tổng = <b>39</b>. Nhờ nợ đã nằm sẵn trong tree của [2,3], query không cần xuống các lá 2,3 — đó chính là ý nghĩa của lazy.'}
    ];
  }
  };

  var TITLES = {
    prefix: 'Tổng tiền tố: dựng pre rồi trừ',
    backtrack: 'Quay lui: chọn → đệ quy → bỏ chọn',
    bfs: 'BFS trên đồ thị',
    dijkstra: 'Dijkstra: pop nhỏ nhất, nới lỏng cạnh',
    dsu: 'DSU: nối nhóm và nén đường',
    topo: 'Topo Kahn: đỉnh bậc vào 0',
    bit: 'BIT: update(5,+6) và query(6)',
    segtree: 'Segment Tree: query [2,3]',
    lazy: 'Lazy: cộng 10 lên [2,4] rồi hỏi tổng'
  };

  document.querySelectorAll('[data-sim]').forEach(function(root){
    var fn = SIMS[root.getAttribute('data-sim')];
    if (!fn) return;
    var steps = fn();
    root.innerHTML =
      '<div class="sim-head">Mô phỏng: ' + TITLES[root.getAttribute('data-sim')] + '</div>' +
      '<div class="sim-body"></div>' +
      '<div class="sim-ctl"><button type="button" class="sim-prev">← Bước trước</button>' +
      '<button type="button" class="sim-next">Bước tiếp →</button>' +
      '<span class="sim-count"></span></div>' +
      '<div class="sim-msg"></div>';
    var idx = 0;
    function render(){
      var s = steps[idx];
      root.querySelector('.sim-body').innerHTML = s.html;
      root.querySelector('.sim-msg').innerHTML = s.msg;
      root.querySelector('.sim-count').textContent = 'Bước ' + (idx + 1) + '/' + steps.length;
      root.querySelector('.sim-prev').disabled = idx === 0;
      root.querySelector('.sim-next').disabled = idx === steps.length - 1;
    }
    root.querySelector('.sim-prev').addEventListener('click', function(){ if (idx > 0){ idx--; render(); } });
    root.querySelector('.sim-next').addEventListener('click', function(){ if (idx < steps.length - 1){ idx++; render(); } });
    render();
  });
})();
