export function drawChart(canvas, results, colors) {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;
  const pad = 14;

  canvas.width = width * ratio;
  canvas.height = height * ratio;

  const context = canvas.getContext('2d');
  context.scale(ratio, ratio);
  context.clearRect(0, 0, width, height);
  context.strokeStyle = colors.line;
  context.lineWidth = 1;

  for (let i = 1; i < 4; i += 1) {
    const y = pad + ((height - pad * 2) / 4) * i;
    context.beginPath();
    context.setLineDash([3, 5]);
    context.moveTo(pad, y);
    context.lineTo(width - pad, y);
    context.stroke();
  }

  if (!results.length) {
    context.setLineDash([]);
    context.fillStyle = colors.muted;
    context.font = '12px system-ui';
    context.textAlign = 'center';
    context.fillText('Здесь появится история тренировок', width / 2, height / 2 + 5);
    return;
  }

  const values = results.slice(-10);
  const max = Math.max(60, ...values.map(item => item.wpm)) * 1.15;
  const point = (item, index) => ({
    x: values.length === 1 ? width / 2 : pad + index * (width - pad * 2) / (values.length - 1),
    y: height - pad - item.wpm / max * (height - pad * 2)
  });

  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, colors.fill);
  gradient.addColorStop(1, 'transparent');

  context.beginPath();
  values.forEach((item, index) => {
    const current = point(item, index);
    if (index) context.lineTo(current.x, current.y);
    else context.moveTo(current.x, current.y);
  });
  const last = point(values.at(-1), values.length - 1);
  context.lineTo(last.x, height - pad);
  context.lineTo(point(values[0], 0).x, height - pad);
  context.closePath();
  context.fillStyle = gradient;
  context.fill();

  context.beginPath();
  context.setLineDash([]);
  values.forEach((item, index) => {
    const current = point(item, index);
    if (index) context.lineTo(current.x, current.y);
    else context.moveTo(current.x, current.y);
  });
  context.strokeStyle = colors.accent;
  context.lineWidth = 2.2;
  context.stroke();

  values.forEach((item, index) => {
    const current = point(item, index);
    context.beginPath();
    context.arc(current.x, current.y, 3.5, 0, Math.PI * 2);
    context.fillStyle = colors.surface;
    context.fill();
    context.strokeStyle = colors.accent;
    context.lineWidth = 2;
    context.stroke();

    if (item.errors) {
      context.beginPath();
      context.arc(current.x, height - 7, Math.min(4, 2 + item.errors / 5), 0, Math.PI * 2);
      context.fillStyle = colors.danger;
      context.fill();
    }
  });
}
