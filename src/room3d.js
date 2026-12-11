(function () {
  class CallRoom3D {
    constructor() {
      this.container = document.getElementById('scene-container');
      this.fallbackCanvas = document.getElementById('room-fallback-canvas');
      this.reticleEl = document.getElementById('reticle');
      this.reticleDot = this.reticleEl.querySelector('.reticle-dot');
      this.reticleLabel = document.getElementById('reticle-label');

      this.useThree = typeof window.THREE !== 'undefined';
      this.mode = 'standing'; // 'standing' | 'seated'
      this.activeHover = null;
      this.onInteract = null;

      this.playerPos = { x: 0.4, y: 1.62, z: 2.0 };
      this.yaw = 0.32;
      this.pitch = -0.06;
      this.keys = {};
      this.pointerNorm = { x: 0, y: 0 };

      this.seatPos = { x: -0.22, y: 1.24, z: -0.82 };
      this.seatYaw = 0;
      this.seatPitch = -0.04;

      this.monCanvas = null;
      this.monTexture = null;
      this.interactables = [];

      this.init();
    }

    init() {
      if (this.useThree) {
        this.initThree();
      } else {
        this.initFallback2D();
      }
      this.bindEvents();
      this.animate();
    }

    getAdaptiveFov() {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      return aspect < 1 ? 82 : 60;
    }

    initThree() {
      const THREE = window.THREE;
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x0b1416);
      this.scene.fog = new THREE.Fog(0x0b1416, 4.5, 11);

      this.camera = new THREE.PerspectiveCamera(
        this.getAdaptiveFov(),
        window.innerWidth / window.innerHeight,
        0.05,
        30
      );
      this.camera.position.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);

      this.renderer = new THREE.WebGLRenderer({ antialias: true });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.container.insertBefore(this.renderer.domElement, this.reticleEl);

      this.raycaster = new THREE.Raycaster();

      const ambient = new THREE.AmbientLight(0x88b0aa, 0.44);
      this.scene.add(ambient);

      const ceilingLight = new THREE.PointLight(0xd9ece8, 0.55, 10);
      ceilingLight.position.set(0, 2.85, 0.3);
      this.scene.add(ceilingLight);

      const lampLight = new THREE.SpotLight(0xffe7b8, 1.35, 6, Math.PI / 3.3, 0.55);
      lampLight.position.set(-1.35, 1.52, -1.55);
      lampLight.target.position.set(-0.22, 0.78, -1.65);
      this.scene.add(lampLight);
      this.scene.add(lampLight.target);

      this.buildRoomGeometry();
    }

    createMonitorTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 768;
      canvas.height = 420;
      this.monCanvas = canvas;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#dff0fa';
      ctx.fillRect(0, 0, 768, 420);

      if (this.useThree) {
        const tex = new window.THREE.CanvasTexture(canvas);
        tex.minFilter = window.THREE.LinearFilter;
        this.monTexture = tex;
        return tex;
      }
      return null;
    }

    buildRoomGeometry() {
      const THREE = window.THREE;
      const addBox = (w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0) => {
        const geo = new THREE.BoxGeometry(w, h, d);
        const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0.08 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.rotation.set(rx, ry, rz);
        this.scene.add(mesh);
        return mesh;
      };

      // Checkered hospital floor
      const floorCanvas = document.createElement('canvas');
      floorCanvas.width = 256;
      floorCanvas.height = 256;
      const fctx = floorCanvas.getContext('2d');
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          fctx.fillStyle = (r + c) % 2 === 0 ? '#1b2226' : '#222b30';
          fctx.fillRect(c * 32, r * 32, 32, 32);
        }
      }
      const floorTex = new THREE.CanvasTexture(floorCanvas);
      floorTex.wrapS = THREE.RepeatWrapping;
      floorTex.wrapT = THREE.RepeatWrapping;
      floorTex.repeat.set(4, 4);
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(7.2, 6.4),
        new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 })
      );
      floor.rotation.x = -Math.PI / 2;
      this.scene.add(floor);

      // Walls & Ceiling
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x26433e, roughness: 0.9 });
      const backWall = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.2), wallMat);
      backWall.position.set(0, 1.6, -2.4);
      this.scene.add(backWall);

      const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), wallMat);
      leftWall.position.set(-2.9, 1.6, 0.8);
      leftWall.rotation.y = Math.PI / 2;
      this.scene.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), wallMat);
      rightWall.position.set(2.9, 1.6, 0.8);
      rightWall.rotation.y = -Math.PI / 2;
      this.scene.add(rightWall);

      const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.2), wallMat);
      frontWall.position.set(0, 1.6, 3.4);
      frontWall.rotation.y = Math.PI;
      this.scene.add(frontWall);

      const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(7.2, 6.4),
        new THREE.MeshStandardMaterial({ color: 0x162422, roughness: 0.95 })
      );
      ceiling.position.set(0, 3.1, 0.5);
      ceiling.rotation.x = Math.PI / 2;
      this.scene.add(ceiling);

      // Door (Left wall — leave room for bedside exam or answer knock)
      const door = addBox(0.12, 2.2, 0.95, 0x6b4528, -2.84, 1.1, 1.35);
      door.userData = { interactId: 'door', label: 'Door — Leave room to see patient / Answer knock (E)' };
      this.interactables.push(door);
      addBox(0.05, 0.04, 0.14, 0x9aa6ab, -2.76, 1.05, 1.0);

      // Desk
      addBox(2.45, 0.07, 0.92, 0xb88b5a, -0.22, 0.76, -1.78);
      addBox(0.08, 0.74, 0.84, 0x3b2d22, -1.35, 0.37, -1.78);
      addBox(0.08, 0.74, 0.84, 0x3b2d22, 0.9, 0.37, -1.78);

      // Desk Lamp
      addBox(0.22, 0.03, 0.22, 0x4b8783, -1.24, 0.81, -1.86);
      addBox(0.03, 0.58, 0.03, 0x7a9694, -1.28, 1.1, -1.9);
      addBox(0.18, 0.14, 0.22, 0x1e2c2f, -1.2, 1.42, -1.78, 0.35, 0.3, -0.25);

      // SINGLE WIDE EPOCH MONITOR centered on desk
      const monGroup = new THREE.Group();
      monGroup.position.set(-0.22, 1.17, -1.9);

      const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 0.64, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x12181c, roughness: 0.45 })
      );
      monGroup.add(bezel);

      const tex = this.createMonitorTexture();
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(1.12, 0.58),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      screen.position.z = 0.022;
      screen.userData = { interactId: 'monitor_0', label: 'Open Epoch EHR Workstation (Space / 1-3)' };
      this.interactables.push(screen);
      monGroup.add(screen);

      const stand = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.28, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x1a2228 })
      );
      stand.position.set(0, -0.34, -0.02);
      monGroup.add(stand);

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.02, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x1a2228 })
      );
      base.position.set(0, -0.42, 0);
      monGroup.add(base);
      this.scene.add(monGroup);

      // Keyboard, Mousepad, Mouse, Notepad
      addBox(0.46, 0.025, 0.16, 0x1d262b, -0.22, 0.805, -1.47);
      addBox(0.22, 0.008, 0.24, 0x1a252d, 0.22, 0.798, -1.48);
      addBox(0.06, 0.028, 0.1, 0x11171b, 0.22, 0.815, -1.48);
      addBox(0.24, 0.006, 0.3, 0xf2edd8, -0.92, 0.798, -1.48, 0, 0.14, 0);

      // ENERGY DRINK CAN on desk (bright cyan/lime glowing can)
      const can = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.15, 14),
        new THREE.MeshStandardMaterial({
          color: 0x16b8f3,
          emissive: 0x09445a,
          roughness: 0.28,
          metalness: 0.55
        })
      );
      can.position.set(0.55, 0.87, -1.47);
      can.userData = {
        interactId: 'energydrink',
        label: 'Energy Drink — +Energy, 0 min (faster drain later) [R]'
      };
      this.interactables.push(can);
      this.scene.add(can);

      // Lime stripe ring on energy drink
      const stripe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.043, 0.043, 0.035, 14),
        new THREE.MeshStandardMaterial({ color: 0x62f598, emissive: 0x1a5c32 })
      );
      stripe.position.set(0.55, 0.89, -1.47);
      stripe.userData = can.userData;
      this.interactables.push(stripe);
      this.scene.add(stripe);

      // Swivel Chair
      const chairGroup = new THREE.Group();
      chairGroup.position.set(-0.22, 0, -0.82);
      const seat = new THREE.Mesh(
        new THREE.BoxGeometry(0.52, 0.08, 0.5),
        new THREE.MeshStandardMaterial({ color: 0x9b7956, roughness: 0.7 })
      );
      seat.position.y = 0.48;
      seat.userData = { interactId: 'chair', label: 'Sit down at Epoch workstation (C)' };
      this.interactables.push(seat);
      chairGroup.add(seat);

      const back = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.56, 0.07),
        new THREE.MeshStandardMaterial({ color: 0x9b7956, roughness: 0.7 })
      );
      back.position.set(0, 0.78, 0.23);
      back.userData = seat.userData;
      this.interactables.push(back);
      chairGroup.add(back);

      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8),
        new THREE.MeshStandardMaterial({ color: 0x181e22 })
      );
      post.position.y = 0.24;
      chairGroup.add(post);
      this.scene.add(chairGroup);

      // Call Bed (Right Wall — functional 25 min rest)
      const bedData = {
        interactId: 'bed',
        label: 'Call Bed — Rest 25 min (+Energy, resets drain rate)'
      };
      const bedBase = addBox(1.05, 0.34, 2.05, 0x3b4952, 2.25, 0.17, -0.55);
      bedBase.userData = bedData;
      this.interactables.push(bedBase);
      const mattress = addBox(0.98, 0.15, 1.98, 0xcfd7db, 2.25, 0.41, -0.55);
      mattress.userData = bedData;
      this.interactables.push(mattress);
      addBox(0.68, 0.1, 0.34, 0xe8eef0, 2.25, 0.52, -1.32);
      addBox(0.99, 0.06, 0.55, 0x20598a, 2.25, 0.5, 0.16);

      // Wall Poster ("SEE THE PATIENT")
      const posterCanvas = document.createElement('canvas');
      posterCanvas.width = 256;
      posterCanvas.height = 320;
      const pctx = posterCanvas.getContext('2d');
      pctx.fillStyle = '#e7e2d1';
      pctx.fillRect(0, 0, 256, 320);
      pctx.fillStyle = '#19292e';
      pctx.fillRect(10, 10, 236, 62);
      pctx.fillStyle = '#f5b942';
      pctx.font = 'bold 20px sans-serif';
      pctx.textAlign = 'center';
      pctx.fillText('LEAVE THE ROOM', 128, 36);
      pctx.fillText('SEE THE PATIENT', 128, 60);
      pctx.fillStyle = '#1b282c';
      pctx.font = 'bold 15px sans-serif';
      pctx.fillText('1. Open Epoch Summary', 128, 118);
      pctx.fillText('2. Walk Out Door [E]', 128, 158);
      pctx.fillText('3. Examine Bedside', 128, 198);
      pctx.fillText('4. Push Back w/ Data', 128, 238);

      const poster = new THREE.Mesh(
        new THREE.PlaneGeometry(0.68, 0.85),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(posterCanvas) })
      );
      poster.position.set(1.55, 1.82, -2.38);
      this.scene.add(poster);

      // Whiteboard on right wall
      const wbCanvas = document.createElement('canvas');
      wbCanvas.width = 360;
      wbCanvas.height = 220;
      const wctx = wbCanvas.getContext('2d');
      wctx.fillStyle = '#e8eef0';
      wctx.fillRect(0, 0, 360, 220);
      wctx.strokeStyle = '#33434a';
      wctx.lineWidth = 8;
      wctx.strokeRect(0, 0, 360, 220);
      wctx.fillStyle = '#182b34';
      wctx.font = 'bold 24px sans-serif';
      wctx.fillText('NIGHT FLOAT · PGY-1', 22, 40);
      wctx.font = '18px sans-serif';
      wctx.fillText('Senior: Dr. Vasquez (PGY-3)', 22, 82);
      wctx.fillText('Rapid Response: x4444', 22, 114);
      wctx.fillStyle = '#146287';
      wctx.fillText('Energy Drink = faster crash!', 22, 154);
      wctx.fillStyle = '#1d7559';
      wctx.fillText('Bed Rest = 25m, resets drain', 22, 186);

      const wb = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 0.7),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(wbCanvas) })
      );
      wb.position.set(2.87, 1.75, -0.35);
      wb.rotation.y = -Math.PI / 2;
      this.scene.add(wb);
    }

    initFallback2D() {
      this.fallbackCanvas.classList.remove('hidden');
      this.createMonitorTexture();
      this.resize();
    }

    // Live Epoch ChartSpace preview on the single 3D monitor
    updateMonitors({ cases, selectedCase, clockStr }) {
      const canvas = this.monCanvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      // Epoch top bar
      ctx.fillStyle = '#f5f9fc';
      ctx.fillRect(0, 0, 768, 420);
      ctx.fillStyle = '#3c9dd4';
      ctx.fillRect(0, 0, 768, 38);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(12, 7, 68, 24);
      ctx.fillStyle = '#c81e3a';
      ctx.font = 'italic bold 16px sans-serif';
      ctx.fillText('Epoch', 21, 24);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('ChartSpace — NIGHT FLOAT', 96, 24);
      ctx.font = '14px monospace';
      ctx.fillText(clockStr || '11:00 PM', 670, 24);

      // Storyboard sidebar (left)
      ctx.fillStyle = '#dff0fa';
      ctx.fillRect(0, 38, 178, 382);
      ctx.strokeStyle = '#b4d2e4';
      ctx.strokeRect(0, 38, 178, 382);

      if (selectedCase) {
        ctx.fillStyle = '#152635';
        ctx.font = 'bold 15px sans-serif';
        ctx.fillText(selectedCase.patient.slice(0, 18), 12, 72);
        ctx.fillStyle = '#3c5d75';
        ctx.font = '12px sans-serif';
        ctx.fillText(selectedCase.room.slice(0, 22), 12, 92);
        ctx.fillText(selectedCase.chart.mrn, 12, 112);
        ctx.fillStyle = '#b71c1c';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('Allergies: ' + selectedCase.chart.allergies.slice(0, 14), 12, 138);
      } else {
        ctx.fillStyle = '#3c5d75';
        ctx.font = '13px sans-serif';
        ctx.fillText('No patient open', 14, 80);
      }

      // 3 Tabs bar
      ctx.fillStyle = '#cfe7f6';
      ctx.fillRect(178, 38, 590, 34);
      ['1 Patient List', '2 Summary', '3 Orders'].forEach((t, i) => {
        ctx.fillStyle = i === 0 ? '#ffffff' : '#b7daf0';
        ctx.fillRect(188 + i * 145, 44, 138, 28);
        ctx.fillStyle = '#0e2e44';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(t, 198 + i * 145, 62);
      });

      // Patient rows preview
      const list = (cases || []).slice(0, 5);
      list.forEach((c, i) => {
        const y = 94 + i * 58;
        const isSel = selectedCase && selectedCase.id === c.id;
        ctx.fillStyle = isSel ? '#d5ecfa' : '#ffffff';
        ctx.fillRect(192, y, 560, 48);
        ctx.strokeStyle = '#cde0ec';
        ctx.strokeRect(192, y, 560, 48);

        ctx.fillStyle = c.priority === 'STAT' ? '#fde2e2' : c.priority === 'URGENT' ? '#fef3c7' : '#e0f2fe';
        ctx.fillRect(202, y + 11, 74, 24);
        ctx.fillStyle = c.priority === 'STAT' ? '#b71c1c' : '#163b54';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(c.priority, 212, y + 28);

        ctx.fillStyle = '#152635';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(c.patient, 288, y + 22);
        ctx.fillStyle = '#476880';
        ctx.font = '12px sans-serif';
        ctx.fillText(c.issueShort.slice(0, 44), 288, y + 40);

        ctx.fillStyle = c._resolved ? '#047857' : '#b45309';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(c._resolved ? 'Signed' : 'Open', 690, y + 28);
      });

      if (this.monTexture) {
        this.monTexture.needsUpdate = true;
      }
    }

    setMode(mode) {
      this.mode = mode;
      if (mode === 'seated') {
        this.reticleEl.classList.add('hidden');
      } else {
        this.reticleEl.classList.remove('hidden');
      }
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize());
      window.addEventListener('keydown', (e) => { this.keys[e.code] = true; });
      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

      this.isDragging = false;
      this.lastMouse = { x: 0, y: 0 };

      this.container.addEventListener('mousedown', (e) => {
        this.isDragging = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
      });
      window.addEventListener('mouseup', () => { this.isDragging = false; });
      window.addEventListener('mousemove', (e) => {
        this.pointerNorm.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.pointerNorm.y = -(e.clientY / window.innerHeight) * 2 + 1;

        if (this.mode === 'standing' && this.isDragging) {
          const dx = e.clientX - this.lastMouse.x;
          const dy = e.clientY - this.lastMouse.y;
          this.yaw -= dx * 0.004;
          this.pitch = Math.max(-0.7, Math.min(0.7, this.pitch - dy * 0.004));
          this.lastMouse = { x: e.clientX, y: e.clientY };
        }
      });

      // Touch look-around + tap-to-interact support for iPhone / mobile
      this.touchStartPos = { x: 0, y: 0 };
      this.touchMoved = false;

      this.container.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          this.isDragging = true;
          this.touchMoved = false;
          this.touchStartPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          this.lastMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }
      }, { passive: true });
      window.addEventListener('touchend', (e) => {
        if (this.isDragging && !this.touchMoved && e.changedTouches && e.changedTouches.length === 1) {
          const t = e.changedTouches[0];
          this.handleTapAt(t.clientX, t.clientY);
        }
        this.isDragging = false;
      });
      this.container.addEventListener('touchmove', (e) => {
        if (this.isDragging && e.touches.length === 1) {
          const t = e.touches[0];
          const totalDist = Math.hypot(t.clientX - this.touchStartPos.x, t.clientY - this.touchStartPos.y);
          if (totalDist > 8) this.touchMoved = true;
          if (this.mode === 'standing') {
            const dx = t.clientX - this.lastMouse.x;
            const dy = t.clientY - this.lastMouse.y;
            this.yaw -= dx * 0.005;
            this.pitch = Math.max(-0.7, Math.min(0.7, this.pitch - dy * 0.005));
          }
          this.lastMouse = { x: t.clientX, y: t.clientY };
        }
      }, { passive: true });

      this.container.addEventListener('click', (e) => {
        this.handleTapAt(e.clientX, e.clientY);
      });
    }

    handleTapAt(clientX, clientY) {
      if (!this.onInteract) return;
      if (this.useThree && this.raycaster) {
        const nx = (clientX / window.innerWidth) * 2 - 1;
        const ny = -(clientY / window.innerHeight) * 2 + 1;
        this.raycaster.setFromCamera(new window.THREE.Vector2(nx, ny), this.camera);
        const directHits = this.raycaster.intersectObjects(this.interactables, false);
        if (directHits.length > 0 && directHits[0].distance < 5.2) {
          this.onInteract(directHits[0].object.userData.interactId);
          return;
        }
        if (this.activeHover) {
          this.onInteract(this.activeHover.interactId);
        }
      } else {
        this.onInteract('monitor_0');
      }
    }

    resize() {
      if (this.useThree && this.renderer) {
        this.camera.fov = this.getAdaptiveFov();
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      } else if (this.fallbackCanvas) {
        this.fallbackCanvas.width = window.innerWidth;
        this.fallbackCanvas.height = window.innerHeight;
      }
    }

    updateStandingMovement() {
      if (this.mode !== 'standing') return;
      const speed = (this.keys.ShiftLeft || this.keys.ShiftRight) ? 0.065 : 0.036;
      const forwardX = -Math.sin(this.yaw);
      const forwardZ = -Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);

      if (this.keys.KeyW || this.keys.ArrowUp) {
        this.playerPos.x += forwardX * speed;
        this.playerPos.z += forwardZ * speed;
      }
      if (this.keys.KeyS || this.keys.ArrowDown) {
        this.playerPos.x -= forwardX * speed;
        this.playerPos.z -= forwardZ * speed;
      }
      if (this.keys.KeyA || this.keys.ArrowLeft) {
        this.playerPos.x -= rightX * speed;
        this.playerPos.z -= rightZ * speed;
      }
      if (this.keys.KeyD || this.keys.ArrowRight) {
        this.playerPos.x += rightX * speed;
        this.playerPos.z += rightZ * speed;
      }

      this.playerPos.x = Math.max(-2.3, Math.min(1.6, this.playerPos.x));
      this.playerPos.z = Math.max(-0.9, Math.min(2.7, this.playerPos.z));
    }

    updateCameraAndHover() {
      if (!this.useThree) return;

      if (this.mode === 'standing') {
        this.camera.position.lerp(
          new window.THREE.Vector3(this.playerPos.x, this.playerPos.y, this.playerPos.z),
          0.18
        );
        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y += (this.yaw - this.camera.rotation.y) * 0.2;
        this.camera.rotation.x += (this.pitch - this.camera.rotation.x) * 0.2;
        this.raycaster.setFromCamera(new window.THREE.Vector2(0, 0), this.camera);
      } else {
        this.camera.position.lerp(
          new window.THREE.Vector3(this.seatPos.x, this.seatPos.y, this.seatPos.z),
          0.14
        );
        const edgePan = Math.abs(this.pointerNorm.x) > 0.45
          ? -Math.sign(this.pointerNorm.x) * (Math.abs(this.pointerNorm.x) - 0.45) * 0.5
          : 0;
        const targetYaw = this.seatYaw + edgePan;
        const targetPitch = this.seatPitch + this.pointerNorm.y * 0.08;
        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y += (targetYaw - this.camera.rotation.y) * 0.12;
        this.camera.rotation.x += (targetPitch - this.camera.rotation.x) * 0.12;
        this.raycaster.setFromCamera(
          new window.THREE.Vector2(this.pointerNorm.x, this.pointerNorm.y),
          this.camera
        );
      }

      const hits = this.raycaster.intersectObjects(this.interactables, false);
      if (hits.length > 0 && hits[0].distance < 4.5) {
        const data = hits[0].object.userData;
        this.activeHover = data;
        this.reticleDot.classList.add('active');
        this.reticleLabel.textContent = data.label;
        this.reticleLabel.classList.remove('hidden');
        this.container.style.cursor = 'pointer';
      } else {
        this.activeHover = null;
        this.reticleDot.classList.remove('active');
        this.reticleLabel.classList.add('hidden');
        this.container.style.cursor = this.mode === 'standing' ? 'grab' : 'default';
      }
    }

    renderFallback2D() {
      const c = this.fallbackCanvas;
      const ctx = c.getContext('2d');
      const w = c.width;
      const h = c.height;

      const grad = ctx.createRadialGradient(w * 0.4, h * 0.4, 40, w * 0.5, h * 0.5, w * 0.75);
      grad.addColorStop(0, '#365852');
      grad.addColorStop(1, '#101c1d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#a4794d';
      ctx.fillRect(0, h * 0.65, w, h * 0.35);

      const mw = Math.min(680, w * 0.58);
      const mh = mw * 0.55;
      const mx = (w - mw) / 2;
      const my = h * 0.2;
      ctx.fillStyle = '#0d1417';
      ctx.fillRect(mx - 10, my - 10, mw + 20, mh + 20);
      if (this.monCanvas) {
        ctx.drawImage(this.monCanvas, mx, my, mw, mh);
      }
    }

    animate() {
      requestAnimationFrame(() => this.animate());
      this.updateStandingMovement();
      if (this.useThree) {
        this.updateCameraAndHover();
        this.renderer.render(this.scene, this.camera);
      } else {
        this.renderFallback2D();
      }
    }
  }

  window.CallRoom3D = CallRoom3D;
})();
