import { useEffect, useRef } from 'react';

export default function CosmicCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Multi-layer Starfield
    const starCount = Math.min(Math.floor((width * height) / 7500), 160);
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() < 0.15 ? Math.random() * 1.8 + 1.2 : Math.random() * 0.9 + 0.3,
      alpha: Math.random() * 0.75 + 0.25,
      speedX: (Math.random() - 0.5) * 0.12,
      speedY: (Math.random() - 0.5) * 0.12,
      twinkleSpeed: Math.random() * 0.025 + 0.008,
      hasSpike: Math.random() < 0.12,
      hue: Math.random() > 0.75 ? 42 : Math.random() > 0.4 ? 198 : 220
    }));

    // Shooting Stars (Meteors)
    const meteors = [];
    const spawnMeteor = () => {
      if (meteors.length < 2 && Math.random() < 0.015) {
        meteors.push({
          x: Math.random() * width * 0.8 + width * 0.1,
          y: Math.random() * (height * 0.4),
          length: Math.random() * 90 + 50,
          speed: Math.random() * 8 + 6,
          angle: (Math.PI / 4) + (Math.random() - 0.5) * 0.2,
          opacity: 1,
          fade: Math.random() * 0.02 + 0.015
        });
      }
    };

    let mouse = { x: -2000, y: -2000 };
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    let tick = 0;

    const render = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, width, height);

      // 1. Atmospheric Deep Cosmic Nebular Glows (Soft layered lighting)
      const grad1 = ctx.createRadialGradient(
        width * 0.25 + Math.sin(tick * 0.4) * 80,
        height * 0.2 + Math.cos(tick * 0.3) * 60,
        0,
        width * 0.25,
        height * 0.2,
        width * 0.55
      );
      grad1.addColorStop(0, 'rgba(56, 189, 248, 0.045)');
      grad1.addColorStop(0.5, 'rgba(14, 165, 233, 0.015)');
      grad1.addColorStop(1, 'transparent');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      const grad2 = ctx.createRadialGradient(
        width * 0.75 + Math.cos(tick * 0.35) * 70,
        height * 0.65 + Math.sin(tick * 0.45) * 70,
        0,
        width * 0.75,
        height * 0.65,
        width * 0.6
      );
      grad2.addColorStop(0, 'rgba(212, 175, 55, 0.04)');
      grad2.addColorStop(0.5, 'rgba(168, 85, 247, 0.02)');
      grad2.addColorStop(1, 'transparent');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);

      // 2. Rotating Astrolabe Coordinate Rings in background
      const centerX = width * 0.5;
      const centerY = height * 0.45;
      const ringRadius = Math.min(width, height) * 0.42;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(tick * 0.05);

      // Outer delicate coordinate circle
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.035)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Inner dashed ring
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.025)';
      ctx.setLineDash([2, 16]);
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius * 0.65, 0, Math.PI * 2);
      ctx.stroke();

      // Cardinal celestial axis ticks
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.03)';
      for (let a = 0; a < 8; a++) {
        const rad = (a * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(rad) * (ringRadius * 0.55), Math.sin(rad) * (ringRadius * 0.55));
        ctx.lineTo(Math.cos(rad) * ringRadius, Math.sin(rad) * ringRadius);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Render Stars & Constellations
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        star.x += star.speedX;
        star.y += star.speedY;

        if (star.x < 0) star.x = width;
        if (star.x > width) star.x = 0;
        if (star.y < 0) star.y = height;
        if (star.y > height) star.y = 0;

        const currentAlpha = Math.abs(Math.sin(tick * star.twinkleSpeed * 12)) * star.alpha + 0.2;

        let colorBase = '226, 232, 240';
        if (star.hue === 42) colorBase = '245, 158, 11';
        if (star.hue === 198) colorBase = '56, 189, 248';

        // Draw Star Glow Aura for brighter stars
        if (star.radius > 1.2) {
          const auraGrad = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.radius * 3.5);
          auraGrad.addColorStop(0, `rgba(${colorBase}, ${currentAlpha * 0.6})`);
          auraGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = auraGrad;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.radius * 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw Star Core
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${colorBase}, ${currentAlpha})`;
        ctx.fill();

        // Diffraction Spikes for prominent stars
        if (star.hasSpike && star.radius > 1.2) {
          ctx.strokeStyle = `rgba(${colorBase}, ${currentAlpha * 0.4})`;
          ctx.lineWidth = 0.6;
          const spikeLen = star.radius * 4;
          ctx.beginPath();
          ctx.moveTo(star.x - spikeLen, star.y);
          ctx.lineTo(star.x + spikeLen, star.y);
          ctx.moveTo(star.x, star.y - spikeLen);
          ctx.lineTo(star.x, star.y + spikeLen);
          ctx.stroke();
        }

        // Connect nearby stars with luminous constellation filament
        for (let j = i + 1; j < stars.length; j++) {
          const starB = stars[j];
          const dx = star.x - starB.x;
          const dy = star.y - starB.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 115) {
            ctx.beginPath();
            ctx.moveTo(star.x, star.y);
            ctx.lineTo(starB.x, starB.y);
            const lineAlpha = (1 - dist / 115) * 0.16;
            ctx.strokeStyle = `rgba(56, 189, 248, ${lineAlpha})`;
            ctx.lineWidth = 0.55;
            ctx.stroke();
          }
        }

        // Mouse Constellation Gravitational Web
        const mdx = star.x - mouse.x;
        const mdy = star.y - mouse.y;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 160) {
          ctx.beginPath();
          ctx.moveTo(star.x, star.y);
          ctx.lineTo(mouse.x, mouse.y);
          const mAlpha = (1 - mDist / 160) * 0.35;
          ctx.strokeStyle = `rgba(212, 175, 55, ${mAlpha})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }

      // 4. Shooting Stars / Meteors
      spawnMeteor();
      for (let m = meteors.length - 1; m >= 0; m--) {
        const meteor = meteors[m];
        meteor.x += Math.cos(meteor.angle) * meteor.speed;
        meteor.y += Math.sin(meteor.angle) * meteor.speed;
        meteor.opacity -= meteor.fade;

        if (meteor.opacity <= 0 || meteor.x > width || meteor.y > height) {
          meteors.splice(m, 1);
          continue;
        }

        const tailX = meteor.x - Math.cos(meteor.angle) * meteor.length;
        const tailY = meteor.y - Math.sin(meteor.angle) * meteor.length;

        const mGrad = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
        mGrad.addColorStop(0, `rgba(255, 255, 255, ${meteor.opacity})`);
        mGrad.addColorStop(0.3, `rgba(56, 189, 248, ${meteor.opacity * 0.7})`);
        mGrad.addColorStop(1, 'transparent');

        ctx.strokeStyle = mGrad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(meteor.x, meteor.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} id="cosmic-star-canvas" />;
}
