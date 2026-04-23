function readGrid(id, rows, R) {
  return Array.from({ length: rows }, (_, i) =>
    Array.from({ length: R }, (_, j) =>
      parseInt(document.getElementById(`${id}_${i}_${j}`).value) || 0
    )
  );
}

function buildTables() {
  const P = +document.getElementById('numP').value;
  const R = +document.getElementById('numR').value;

  const makeTable = (id, rows, withLabel) => {
    let html = `<tr>${withLabel ? '<th>Process</th>' : ''}`;
    for (let j = 0; j < R; j++) html += `<th>R${j}</th>`;
    html += '</tr>';

    for (let i = 0; i < rows; i++) {
      html += `<tr>${withLabel ? `<td>P${i}</td>` : ''}`;
      for (let j = 0; j < R; j++)
        html += `<td><input type="number" id="${id}_${i}_${j}" value="0" min="0"></td>`;
      html += '</tr>';
    }
    return html;
  };

  document.getElementById('tblAvail').innerHTML = makeTable('avail', 1, false);
  document.getElementById('tblAlloc').innerHTML = makeTable('alloc', P, true);
  document.getElementById('tblMax').innerHTML   = makeTable('max', P, true);

  document.getElementById('inputSection').style.display  = 'block';
  document.getElementById('outputSection').style.display = 'none';
}

function runBankers() {
  const P = +document.getElementById('numP').value;
  const R = +document.getElementById('numR').value;

  const avail = readGrid('avail', 1, R)[0];
  const alloc = readGrid('alloc', P, R);
  const max   = readGrid('max', P, R);

  const need = [];
  for (let i = 0; i < P; i++) {
    need[i] = [];
    for (let j = 0; j < R; j++) {
      need[i][j] = max[i][j] - alloc[i][j];
      if (need[i][j] < 0) {
        showResult(false, `Error: P${i} allocation > max for R${j}.`);
        return;
      }
    }
  }

  const work   = [...avail];
  const finish = new Array(P).fill(false);
  const seq    = [];

  let log = `Initial Available: [${avail}]\n\nNeed Matrix:\n`;
  for (let i = 0; i < P; i++) log += `  P${i}: [${need[i]}]\n`;
  log += '\n';

  let count = 0;

  while (count < P) {
    const i = finish.findIndex((done, i) =>
      !done && need[i].every((n, j) => n <= work[j])
    );

    if (i === -1) {
      showResult(false, 'UNSAFE STATE – Deadlock may occur.',
        log + 'No eligible process found – system is UNSAFE!\n');
      return;
    }

    log += `P${i} can run  (Need[${need[i]}] ≤ Work[${[...work]}])\n`;

    for (let j = 0; j < R; j++) work[j] += alloc[i][j];
    log += `  → Release [${alloc[i]}]  ⟹  Work = [${[...work]}]\n\n`;

    finish[i] = true;
    seq.push(`P${i}`);
    count++;
  }

  log += `All processes finished.\nSafe Sequence: ${seq.join(' → ')}`;
  showResult(true, `SAFE STATE ✔  Safe Sequence: ${seq.join(' → ')}`, log);
}

function showResult(isSafe, message, logText = '') {
  const r = document.getElementById('result');
  r.textContent = message;
  r.className   = isSafe ? 'safe' : 'unsafe';
  document.getElementById('log').textContent = logText;
  document.getElementById('outputSection').style.display = 'block';
  document.getElementById('outputSection').scrollIntoView({ behavior: 'smooth' });
}

function resetAll() {
  document.getElementById('inputSection').style.display  = 'none';
  document.getElementById('outputSection').style.display = 'none';
}