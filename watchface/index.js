WatchFace({
  onInit() {
    console.log('PipAI watchface initialized')
  },

  build() {
    const addText = (x, y, w, h, value, size, color, align = hmUI.align.CENTER_H) => {
      return hmUI.createWidget(hmUI.widget.TEXT, {
        x,
        y,
        w,
        h,
        text: value,
        text_size: size,
        color,
        align_h: align,
        align_v: hmUI.align.CENTER_V,
        show_level: hmUI.show_level.ONLY_NORMAL,
      })
    }

    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 0,
      y: 0,
      w: 466,
      h: 466,
      color: 0xFF020A05,
      show_level: hmUI.show_level.ONLY_NORMAL,
    })
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 19,
      y: 19,
      w: 428,
      h: 428,
      radius: 214,
      color: 0xFF164126,
      show_level: hmUI.show_level.ONLY_NORMAL,
    })
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 24,
      y: 24,
      w: 418,
      h: 418,
      radius: 209,
      color: 0xFF030D07,
      show_level: hmUI.show_level.ONLY_NORMAL,
    })

    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 154,
      y: 42,
      w: 158,
      h: 28,
      color: 0xFF00C96B,
      show_level: hmUI.show_level.ONLY_NORMAL,
    })
    addText(154, 42, 158, 28, 'PIP-AI', 18, 0xFF03100A)
    const dayText = addText(74, 78, 318, 18, 'WASTELAND  /  DAY 00', 12, 0xFF78D98F)
    addText(310, 106, 118, 16, 'TIME', 10, 0xFF4F9B66)
    const hourText = addText(305, 122, 122, 80, '00', 72, 0xFF00D878)
    const minuteText = addText(305, 203, 122, 80, '00', 72, 0xFF00D878)

    addText(36, 205, 105, 18, 'PULSE', 10, 0xFF4F9B66)
    const heartText = addText(36, 224, 105, 42, '--', 34, 0xFFB3FFC0)
    addText(36, 279, 105, 18, 'FIELD MODE', 9, 0xFF4F9B66)
    addText(36, 297, 105, 22, 'EXPLORE', 13, 0xFFD8B36A)

    addText(198, 349, 112, 18, 'STEPS', 10, 0xFF4F9B66)
    const stepsText = addText(198, 369, 112, 34, '--', 25, 0xFFB3FFC0)
    addText(72, 342, 100, 16, 'BATTERY', 10, 0xFF4F9B66)
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 86,
      y: 361,
      w: 78,
      h: 28,
      radius: 5,
      color: 0xFF78D98F,
      show_level: hmUI.show_level.ONLY_NORMAL,
    })
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 90,
      y: 365,
      w: 70,
      h: 20,
      radius: 2,
      color: 0xFF030D07,
      show_level: hmUI.show_level.ONLY_NORMAL,
    })
    hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 164,
      y: 369,
      w: 6,
      h: 12,
      color: 0xFF78D98F,
      show_level: hmUI.show_level.ONLY_NORMAL,
    })
    const batteryFill = hmUI.createWidget(hmUI.widget.FILL_RECT, {
      x: 94,
      y: 369,
      w: 1,
      h: 12,
      color: 0xFFB3FFC0,
      show_level: hmUI.show_level.ONLY_NORMAL,
    })
    const batteryText = addText(72, 391, 100, 16, '--%', 13, 0xFFB3FFC0)
    addText(157, 420, 152, 16, 'FIELD TERMINAL', 9, 0xFF4F9B66)

    try {
      const timeSensor = hmSensor.createSensor(hmSensor.id.TIME)
      const updateTime = () => {
        const hour = Number(timeSensor.hour) || 0
        const minute = Number(timeSensor.minute) || 0
        hourText.setProperty(hmUI.prop.MORE, { text: `${hour < 10 ? `0${hour}` : hour}` })
        minuteText.setProperty(hmUI.prop.MORE, { text: `${minute < 10 ? `0${minute}` : minute}` })
        const day = Number(timeSensor.day) || 0
        dayText.setProperty(hmUI.prop.MORE, {
          text: `WASTELAND  /  DAY ${day < 10 ? `0${day}` : day}`,
        })
      }
      updateTime()
      timeSensor.addEventListener(timeSensor.event.MINUTEEND, updateTime)
      timeSensor.addEventListener(timeSensor.event.DAYCHANGE, updateTime)
    } catch (error) {
      console.log('Time sensor unavailable', error)
    }

    try {
      const stepSensor = hmSensor.createSensor(hmSensor.id.STEP)
      const updateSteps = () => {
        stepsText.setProperty(hmUI.prop.MORE, { text: `${stepSensor.current || 0}` })
      }
      updateSteps()
      stepSensor.addEventListener(hmSensor.event.CHANGE, updateSteps)
    } catch (error) {
      console.log('Step sensor unavailable', error)
    }

    try {
      const heartSensor = hmSensor.createSensor(hmSensor.id.HEART)
      const updateHeart = () => {
        const value = Number(heartSensor.last) || 0
        heartText.setProperty(hmUI.prop.MORE, { text: value > 0 ? `${value}` : '--' })
      }
      updateHeart()
      heartSensor.addEventListener(heartSensor.event.LAST, updateHeart)
    } catch (error) {
      console.log('Heart sensor unavailable', error)
    }

    try {
      const batterySensor = hmSensor.createSensor(hmSensor.id.BATTERY)
      const updateBattery = () => {
        const rawValue = Number(batterySensor.current)
        const value = Number.isFinite(rawValue)
          ? Math.max(0, Math.min(100, Math.round(rawValue)))
          : null
        if (value === null) {
          batteryText.setProperty(hmUI.prop.MORE, { text: '--%' })
          batteryFill.setProperty(hmUI.prop.VISIBLE, false)
          return
        }
        const fillWidth = Math.round(62 * value / 100)
        batteryFill.setProperty(hmUI.prop.MORE, {
          x: 94,
          y: 369,
          w: Math.max(1, fillWidth),
          h: 12,
          color: value <= 15 ? 0xFFD8B36A : 0xFFB3FFC0,
        })
        batteryFill.setProperty(hmUI.prop.VISIBLE, value > 0)
        batteryText.setProperty(hmUI.prop.MORE, {
          text: `${value}%`,
        })
      }
      updateBattery()
      batterySensor.addEventListener(hmSensor.event.CHANGE, updateBattery)
    } catch (error) {
      console.log('Battery sensor unavailable', error)
    }
  },

  onDestroy() {
    console.log('index page.js on destroy invoke')
  },
})
