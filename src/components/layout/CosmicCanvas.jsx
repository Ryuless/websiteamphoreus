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
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      ctx.clearRect(0, 0, width, height);

      if (isLight) {
        // ====================================================================
        // LIGHT MODE: CELESTIAL GALACTIC SUN (MATAHARI DI GALAKSI)
        // ====================================================================
        const sunX = width * 0.78 + Math.sin(tick * 0.22) * 14;
        const sunY = Math.min(height * 0.24, 240) + Math.cos(tick * 0.18) * 10;
        const baseSunR = Math.min(width, height) * 0.075;
        const sunR = Math.max(46, Math.min(82, baseSunR));
        const pulse = 1 + Math.sin(tick * 1.4) * 0.045;

        // 1. Wide Galactic Solar Nebula Atmospheric Wash
        const galaxySolarWash = ctx.createRadialGradient(
          sunX,
          sunY,
          sunR * 0.3,
          sunX,
          sunY,
          Math.max(width, height) * 0.78
        );
        galaxySolarWash.addColorStop(0, 'rgba(255, 245, 200, 0.72)');
        galaxySolarWash.addColorStop(0.16, 'rgba(251, 191, 36, 0.34)');
        galaxySolarWash.addColorStop(0.36, 'rgba(245, 158, 11, 0.14)');
        galaxySolarWash.addColorStop(0.62, 'rgba(147, 197, 253, 0.11)');
        galaxySolarWash.addColorStop(1, 'transparent');
        ctx.fillStyle = galaxySolarWash;
        ctx.fillRect(0, 0, width, height);

        // Soft counter-balance pastel nebula in lower-left galaxy arm
        const nebulaArm = ctx.createRadialGradient(
          width * 0.18 + Math.cos(tick * 0.25) * 40,
          height * 0.74 + Math.sin(tick * 0.2) * 30,
          0,
          width * 0.18,
          height * 0.74,
          width * 0.55
        );
        nebulaArm.addColorStop(0, 'rgba(125, 211, 252, 0.22)');
        nebulaArm.addColorStop(0.45, 'rgba(192, 132, 252, 0.11)');
        nebulaArm.addColorStop(1, 'transparent');
        ctx.fillStyle = nebulaArm;
        ctx.fillRect(0, 0, width, height);

        // 2. Rotating Golden Solar Corona Rays
        ctx.save();
        ctx.translate(sunX, sunY);
        ctx.rotate(tick * 0.09);
        const rayCount = 16;
        for (let r = 0; r < rayCount; r++) {
          const angle = (r * Math.PI * 2) / rayCount;
          const rayLen = sunR * (r % 2 === 0 ? 4.4 : 3.1) * pulse;
          const raySpread = r % 2 === 0 ? 0.085 : 0.055;
          const rayGrad = ctx.createLinearGradient(0, 0, Math.cos(angle) * rayLen, Math.sin(angle) * rayLen);
          rayGrad.addColorStop(0, 'rgba(251, 191, 36, 0.26)');
          rayGrad.addColorStop(0.45, 'rgba(245, 158, 11, 0.09)');
          rayGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(angle - raySpread) * rayLen, Math.sin(angle - raySpread) * rayLen);
          ctx.lineTo(Math.cos(angle + raySpread) * rayLen, Math.sin(angle + raySpread) * rayLen);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // 3. Orbital Astrolabe Rings around the Galactic Sun
        ctx.save();
        ctx.translate(sunX, sunY);
        ctx.rotate(-tick * 0.06);
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.22)';
        ctx.lineWidth = 1.1;
        ctx.setLineDash([6, 12]);
        ctx.beginPath();
        ctx.arc(0, 0, sunR * 1.95, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(2, 132, 199, 0.16)';
        ctx.setLineDash([3, 14]);
        ctx.beginPath();
        ctx.arc(0, 0, sunR * 3.1, 0, Math.PI * 2);
        ctx.stroke();

        // Small orbiting golden celestial planetoid on the outer ring
        const orbitAngle = tick * 0.45;
        const orbX = Math.cos(orbitAngle) * (sunR * 1.95);
        const orbY = Math.sin(orbitAngle) * (sunR * 1.95);
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(217, 119, 6, 0.55)';
        ctx.beginPath();
        ctx.arc(orbX, orbY, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 4. Radiant Sun Corona & Luminous Core Orb
        const coronaGrad = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.35 * pulse);
        coronaGrad.addColorStop(0, 'rgba(255, 253, 238, 0.98)');
        coronaGrad.addColorStop(0.32, 'rgba(253, 224, 71, 0.85)');
        coronaGrad.addColorStop(0.56, 'rgba(251, 146, 60, 0.42)');
        coronaGrad.addColorStop(0.8, 'rgba(245, 158, 11, 0.12)');
        coronaGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = coronaGrad;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR * 2.35 * pulse, 0, Math.PI * 2);
        ctx.fill();

        const coreGrad = ctx.createRadialGradient(
          sunX - sunR * 0.18,
          sunY - sunR * 0.18,
          sunR * 0.08,
          sunX,
          sunY,
          sunR * pulse
        );
        coreGrad.addColorStop(0, '#ffffff');
        coreGrad.addColorStop(0.55, '#fef08a');
        coreGrad.addColorStop(0.85, '#fbbf24');
        coreGrad.addColorStop(1, 'rgba(245, 158, 11, 0.85)');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR * pulse, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // 1. Atmospheric Deep Cosmic Nebular Glows (Dark Mode)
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
      }

      // 2. Rotating Astrolabe Coordinate Rings in background
      const centerX = width * 0.5;
      const centerY = height * 0.45;
      const ringRadius = Math.min(width, height) * 0.42;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(tick * 0.05);

      // Outer delicate coordinate circle
      ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.1)' : 'rgba(56, 189, 248, 0.035)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Inner dashed ring
      ctx.strokeStyle = isLight ? 'rgba(217, 119, 6, 0.1)' : 'rgba(212, 175, 55, 0.025)';
      ctx.setLineDash([2, 16]);
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius * 0.65, 0, Math.PI * 2);
      ctx.stroke();

      // Cardinal celestial axis ticks
      ctx.setLineDash([]);
      ctx.strokeStyle = isLight ? 'rgba(71, 85, 105, 0.07)' : 'rgba(148, 163, 184, 0.03)';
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

        const currentAlpha = (Math.abs(Math.sin(tick * star.twinkleSpeed * 12)) * star.alpha + 0.2) * (isLight ? 0.62 : 1);

        let colorBase = isLight ? '100, 116, 139' : '226, 232, 240';
        if (star.hue === 42) colorBase = isLight ? '217, 119, 6' : '245, 158, 11';
        if (star.hue === 198) colorBase = isLight ? '2, 132, 199' : '56, 189, 248';

        // Draw Star Glow Aura for brighter stars
        if (star.radius > 1.2) {
          const auraGrad = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.radius * 3.5);
          auraGrad.addColorStop(0, `rgba(${colorBase}, ${currentAlpha * 0.5})`);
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
            const lineAlpha = (1 - dist / 115) * (isLight ? 0.14 : 0.16);
            ctx.strokeStyle = isLight ? `rgba(2, 132, 199, ${lineAlpha})` : `rgba(56, 189, 248, ${lineAlpha})`;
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
          const mAlpha = (1 - mDist / 160) * (isLight ? 0.25 : 0.35);
          ctx.strokeStyle = isLight ? `rgba(180, 83, 9, ${mAlpha})` : `rgba(212, 175, 55, ${mAlpha})`;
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
        mGrad.addColorStop(0, isLight ? `rgba(2, 132, 199, ${meteor.opacity * 0.65})` : `rgba(255, 255, 255, ${meteor.opacity})`);
        mGrad.addColorStop(0.3, isLight ? `rgba(180, 83, 9, ${meteor.opacity * 0.4})` : `rgba(56, 189, 248, ${meteor.opacity * 0.7})`);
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
