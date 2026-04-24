const sampleSets = [
  "A->B, A->C, B->D, C->E",
  "X->Y, X->Z, Z->P, P->Q",
  "Root->HR, Root->Tech, Tech->Backend, Tech->Frontend"
];

const inputEl = document.getElementById("input");
const samplesEl = document.getElementById("samples");

sampleSets.forEach(sample => {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "sample-chip";
  chip.textContent = sample;
  chip.addEventListener("click", () => {
    inputEl.value = sample;
    inputEl.focus();
  });
  samplesEl.appendChild(chip);
});

function formatTree(obj, indent = "") {
  let result = "";
  const keys = Object.keys(obj);
  
  keys.forEach((key, idx) => {
    const isLast = idx === keys.length - 1;
    result += indent + key + "\n";
    const value = obj[key];
    if (Object.keys(value).length > 0) {
      result += formatTree(value, indent + "  ");
    }
  });
  
  return result;
}

function renderResponse(data) {
  const container = document.getElementById("output");
  const outputContainer = document.getElementById("output-container");
  
  let html = "";
  
  html += `<div class="result-section">
    <div class="result-title">User Information</div>
    <div class="user-info">
      <div><strong>ID:</strong> ${data.user_id}</div>
      <div><strong>Email:</strong> ${data.email_id}</div>
      <div><strong>Roll Number:</strong> ${data.college_roll_number}</div>
    </div>
  </div>`;
  
  html += `<div class="result-section">
    <div class="result-title">Hierarchies</div>`;
  
  if (data.hierarchies && data.hierarchies.length > 0) {
    data.hierarchies.forEach((h, idx) => {
      const isCycle = h.has_cycle;
      html += `<div class="hierarchy-item">
        <div class="hierarchy-header">
          <span class="hierarchy-root">${h.root}</span>`;
      
      if (isCycle) {
        html += `<span class="cycle-badge">CYCLE</span>`;
      } else if (h.depth) {
        html += `<span class="depth-badge">Depth: ${h.depth}</span>`;
      }
      
      html += `</div>
        <div class="tree-structure">${isCycle ? "(Cyclic - no tree structure)" : formatTree(h.tree).trim() || "Empty"}</div>
      </div>`;
    });
  } else {
    html += `<div class="empty-state">No hierarchies found</div>`;
  }
  
  html += `</div>`;
  
  if (data.invalid_entries && data.invalid_entries.length > 0) {
    html += `<div class="result-section">
      <div class="result-title">Invalid Entries</div>
      <div class="list-container">`;
    
    data.invalid_entries.forEach(entry => {
      html += `<div class="list-item">${entry}</div>`;
    });
    
    html += `</div></div>`;
  }
  
  if (data.duplicate_edges && data.duplicate_edges.length > 0) {
    html += `<div class="result-section">
      <div class="result-title">Duplicate Edges</div>
      <div class="list-container">`;
    
    data.duplicate_edges.forEach(edge => {
      html += `<div class="list-item">${edge}</div>`;
    });
    
    html += `</div></div>`;
  }
  
  if (data.summary) {
    html += `<div class="result-section">
      <div class="result-title">Summary</div>
      <div class="summary-grid">
        <div class="summary-stat">
          <span class="summary-stat-value">${data.summary.total_trees}</span>
          <span class="summary-stat-label">Total Trees</span>
        </div>
        <div class="summary-stat">
          <span class="summary-stat-value">${data.summary.total_cycles}</span>
          <span class="summary-stat-label">Total Cycles</span>
        </div>
        <div class="summary-stat">
          <span class="summary-stat-value">${data.summary.largest_tree_root || "-"}</span>
          <span class="summary-stat-label">Largest Tree Root</span>
        </div>
      </div>
    </div>`;
  }
  
  container.innerHTML = html;
  outputContainer.style.display = "block";
}

async function sendData() {
  const button = document.getElementById("submit-btn");
  const outputContainer = document.getElementById("output-container");
  const output = document.getElementById("output");
  const raw = inputEl.value;
  const data = raw.split(",").map(i => i.trim()).filter(i => i);

  button.disabled = true;
  button.textContent = "Building...";
  output.innerHTML = "<div class='empty-state'>Processing request...</div>";
  outputContainer.style.display = "block";

  try {
    const API_URL = "https://bajaj-finserv-ydvx.onrender.com/bfhl";
     const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ data })
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || "Request failed");
    }

    renderResponse(result);
  } catch (error) {
    output.innerHTML = `<div style="color: #f87171; padding: 12px; background: rgba(248, 113, 113, 0.1); border-radius: 10px; border: 1px solid rgba(248, 113, 113, 0.3);">Error: ${error.message}</div>`;
  } finally {
    button.disabled = false;
    button.textContent = "Build Hierarchy";
  }
}