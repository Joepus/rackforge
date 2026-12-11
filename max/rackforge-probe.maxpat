{
 "patcher": {
  "fileversion": 1,
  "openinpresentation": 1,
  "devicewidth": 120,
  "appversion": {
   "major": 9,
   "minor": 0,
   "revision": 0,
   "architecture": "x64",
   "modernui": 1
  },
  "classnamespace": "box",
  "rect": [
   40,
   40,
   1100,
   760
  ],
  "default_fontsize": 12,
  "gridsize": [
   15,
   15
  ],
  "boxes": [
   {
    "box": {
     "id": "midiin",
     "maxclass": "newobj",
     "text": "midiin",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      20,
      20,
      50,
      22
     ]
    }
   },
   {
    "box": {
     "id": "midiout",
     "maxclass": "newobj",
     "text": "midiout",
     "numinlets": 1,
     "numoutlets": 0,
     "outlettype": [],
     "patching_rect": [
      20,
      260,
      55,
      22
     ]
    }
   },
   {
    "box": {
     "id": "thisdevice",
     "maxclass": "newobj",
     "text": "live.thisdevice",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      200,
      20,
      100,
      22
     ]
    }
   },
   {
    "box": {
     "id": "m-init",
     "maxclass": "message",
     "text": "init",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      200,
      50,
      40,
      22
     ]
    }
   },
   {
    "box": {
     "id": "v8",
     "maxclass": "newobj",
     "text": "v8 rackforge-probe-v0.5.1.js",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "patching_rect": [
      200,
      120,
      200,
      22
     ]
    }
   },
   {
    "box": {
     "id": "recv",
     "maxclass": "newobj",
     "text": "receive",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      200,
      160,
      60,
      22
     ]
    }
   },
   {
    "box": {
     "id": "fmt",
     "maxclass": "newobj",
     "text": "midiformat",
     "numinlets": 7,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      200,
      200,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "bg",
     "maxclass": "panel",
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      500,
      20,
      40,
      20
     ],
     "bgfillcolor": [
      0.16,
      0.16,
      0.16,
      1
     ],
     "border": 0,
     "rounded": 0,
     "background": 1,
     "presentation": 1,
     "presentation_rect": [
      0,
      0,
      120,
      169
     ]
    }
   },
   {
    "box": {
     "id": "title",
     "maxclass": "comment",
     "text": "RackForge Probe",
     "fontsize": 13,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1206,
      602,
      110,
      36
     ],
     "presentation": 1,
     "presentation_rect": [
      6,
      2,
      110,
      36
     ],
     "textcolor": [
      1,
      0.62,
      0.15,
      1
     ],
     "fontface": 1,
     "linecount": 2
    }
   },
   {
    "box": {
     "id": "hint",
     "maxclass": "comment",
     "text": "Put me BEFORE the drum plugin. RackForge (after the plugin) plays the hits through me. MIDI passes through.",
     "fontsize": 8.5,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1206,
      644,
      108,
      80
     ],
     "presentation": 1,
     "presentation_rect": [
      6,
      44,
      108,
      80
     ],
     "textcolor": [
      0.6,
      0.6,
      0.6,
      1
     ],
     "linecount": 6
    }
   },
   {
    "box": {
     "id": "ver",
     "maxclass": "comment",
     "text": "v0.5.1",
     "fontsize": 8,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1206,
      750,
      60,
      14
     ],
     "presentation": 1,
     "presentation_rect": [
      6,
      150,
      60,
      14
     ],
     "textcolor": [
      0.45,
      0.45,
      0.45,
      1
     ]
    }
   }
  ],
  "lines": [
   {
    "patchline": {
     "source": [
      "midiin",
      0
     ],
     "destination": [
      "midiout",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "thisdevice",
      0
     ],
     "destination": [
      "m-init",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "m-init",
      0
     ],
     "destination": [
      "v8",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "v8",
      0
     ],
     "destination": [
      "recv",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "recv",
      0
     ],
     "destination": [
      "v8",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "v8",
      1
     ],
     "destination": [
      "fmt",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "fmt",
      0
     ],
     "destination": [
      "midiout",
      0
     ]
    }
   }
  ],
  "parameters": {
   "inherited_shortname": 1
  }
 }
}