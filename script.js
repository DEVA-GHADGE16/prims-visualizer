let totalCost = 0;
let nodes = new vis.DataSet();
let edges = new vis.DataSet();
let network = null;

let graph = {};
let steps = [];
let stepIndex = 0;

/* Add Edge + Auto Create Nodes */
function addEdge(){

  let u = document.getElementById("u").value;
  let v = document.getElementById("v").value;
  let w = document.getElementById("w").value;

  if(u==="" || v==="" || w===""){
    alert("Enter all fields");
    return;
  }

  // create nodes if not exist
  if(!nodes.get(u)){
    nodes.add({id:u,label:u});
  }

  if(!nodes.get(v)){
    nodes.add({id:v,label:v});
  }

  // add edge
  edges.add({
    from:u,
    to:v,
    label:w
  });

  // adjacency list
  if(!graph[u]) graph[u]=[];
  if(!graph[v]) graph[v]=[];

  graph[u].push({node:v,weight:Number(w)});
  graph[v].push({node:u,weight:Number(w)});

  document.getElementById("log").innerHTML +=
  `Edge added: ${u} - ${v} (${w})<br>`;
}

/* Draw Graph */
function generateGraph(){

  let container = document.getElementById("network");

  let data = {
    nodes: nodes,
    edges: edges
  };

  let options = {

    physics: false,   // ❗ Stop curved force layout

    nodes: {
      color: "#97C2FC",
      font: { color: "black" },
      shape: "circle",
      size: 25
    },

    edges: {
      smooth: false,   // ❗ Make edges straight
      color: "gray",
      width: 2,
      font: { align: "top" }
    },

    interaction: {
      dragNodes: true,
      dragView: true,
      zoomView: true
    }

  };

  network = new vis.Network(container, data, options);
}


/* Build Prim Steps */
function runPrim(){
    
  steps=[];
  stepIndex=0;
  totalCost = 0;

  let visited={};
  let pq=[];

  let start = Object.keys(graph)[0];

  pq.push({node:start,parent:null,weight:0});

  while(pq.length>0){

    pq.sort((a,b)=>a.weight-b.weight);
    let cur = pq.shift();

    if(visited[cur.node]) continue;

    visited[cur.node]=true;
    steps.push(cur);

    for(let nb of graph[cur.node]){
      if(!visited[nb.node]){
        pq.push({
          node:nb.node,
          parent:cur.node,
          weight:nb.weight
        });
      }
    }
  }

  document.getElementById("log").innerHTML +=
  "<br>Prim Ready. Click Next Step<br>";
}

/* Animate One Step */
function nextStep(){

  if(stepIndex >= steps.length){
  alert("MST Completed");
  return;
}
  let s = steps[stepIndex];
  totalCost += s.weight;
document.getElementById("costDisplay").innerText =
  "Total Cost: " + totalCost;
  // color node
  nodes.update({
    id:s.node,
    color:{background:"lightgreen"}
  });
  // color edge
  if(s.parent!=null){
    edges.update({
      id: edges.getIds({
        filter:e =>
          (e.from==s.parent && e.to==s.node) ||
          (e.from==s.node && e.to==s.parent)
      })[0],
      color:{color:"green"},
      width:4
    });
  }
  document.getElementById("log").innerHTML +=
  `Added ${s.node} with cost ${s.weight}<br>`;
  stepIndex++;
}
// Press Enter to Add Edge
document.addEventListener("DOMContentLoaded", function(){
  let inputs = ["u", "v", "w"];
  inputs.forEach(id => {
    document.getElementById(id).addEventListener("keypress", function(e){
      if(e.key === "Enter"){
        addEdge();
      }
    });
  });
});
