{
 "patcher": {
  "fileversion": 1,
  "openinpresentation": 1,
  "devicewidth": 560,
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
     "id": "in",
     "maxclass": "newobj",
     "text": "plugin~ 1 2",
     "numinlets": 2,
     "numoutlets": 2,
     "outlettype": [
      "signal",
      "signal"
     ],
     "patching_rect": [
      20,
      20,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "out",
     "maxclass": "newobj",
     "text": "plugout~ 1 2",
     "numinlets": 2,
     "numoutlets": 0,
     "outlettype": [],
     "patching_rect": [
      20,
      300,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "rec",
     "maxclass": "newobj",
     "text": "record~ rfrec_tmp 2",
     "numinlets": 4,
     "numoutlets": 1,
     "outlettype": [
      "signal"
     ],
     "patching_rect": [
      120,
      120,
      130,
      22
     ]
    }
   },
   {
    "box": {
     "id": "buf",
     "maxclass": "newobj",
     "text": "buffer~ rfrec_tmp 1000 2",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "float",
      "bang"
     ],
     "patching_rect": [
      120,
      200,
      160,
      22
     ]
    }
   },
   {
    "box": {
     "id": "absL",
     "maxclass": "newobj",
     "text": "abs~",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      "signal"
     ],
     "patching_rect": [
      300,
      60,
      40,
      22
     ]
    }
   },
   {
    "box": {
     "id": "absR",
     "maxclass": "newobj",
     "text": "abs~",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      "signal"
     ],
     "patching_rect": [
      350,
      60,
      40,
      22
     ]
    }
   },
   {
    "box": {
     "id": "maxi",
     "maxclass": "newobj",
     "text": "maximum~",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      "signal"
     ],
     "patching_rect": [
      300,
      90,
      70,
      22
     ]
    }
   },
   {
    "box": {
     "id": "peak",
     "maxclass": "newobj",
     "text": "peakamp~ 5",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      "float"
     ],
     "patching_rect": [
      300,
      120,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "pre-lvl",
     "maxclass": "newobj",
     "text": "prepend lvl",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      300,
      150,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "v8",
     "maxclass": "newobj",
     "text": "v8 rackforge-v0.5.1.js",
     "numinlets": 1,
     "numoutlets": 5,
     "outlettype": [
      "",
      "",
      "",
      "",
      ""
     ],
     "patching_rect": [
      300,
      300,
      220,
      22
     ]
    }
   },
   {
    "box": {
     "id": "outbuf",
     "maxclass": "newobj",
     "text": "buffer~ rfout_tmp 1000 2",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "float",
      "bang"
     ],
     "patching_rect": [
      120,
      280,
      160,
      22
     ]
    }
   },
   {
    "box": {
     "id": "w-t",
     "maxclass": "newobj",
     "text": "t b",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      120,
      230,
      30,
      22
     ]
    }
   },
   {
    "box": {
     "id": "w-m",
     "maxclass": "message",
     "text": "written",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      120,
      255,
      60,
      22
     ]
    }
   },
   {
    "box": {
     "id": "dsp",
     "maxclass": "newobj",
     "text": "dspstate~",
     "numinlets": 1,
     "numoutlets": 4,
     "outlettype": [
      "",
      "",
      "",
      ""
     ],
     "patching_rect": [
      500,
      20,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "pre-sr",
     "maxclass": "newobj",
     "text": "prepend setsr",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      500,
      50,
      90,
      22
     ]
    }
   },
   {
    "box": {
     "id": "node",
     "maxclass": "newobj",
     "text": "node.script rackforge-node-v0.5.1.js @autostart 1 @watch 0",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "patching_rect": [
      600,
      380,
      300,
      22
     ]
    }
   },
   {
    "box": {
     "id": "pre-node",
     "maxclass": "newobj",
     "text": "prepend node",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      600,
      410,
      90,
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
      300,
      220,
      60,
      22
     ]
    }
   },
   {
    "box": {
     "id": "pre-probe",
     "maxclass": "newobj",
     "text": "prepend probe",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      300,
      250,
      90,
      22
     ]
    }
   },
   {
    "box": {
     "id": "print",
     "maxclass": "newobj",
     "text": "print RackForge",
     "numinlets": 1,
     "numoutlets": 0,
     "outlettype": [],
     "patching_rect": [
      900,
      330,
      90,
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
      500,
      200,
      100,
      22
     ]
    }
   },
   {
    "box": {
     "id": "load-t",
     "maxclass": "newobj",
     "text": "t b b b",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      500,
      230,
      60,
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
      500,
      260,
      40,
      22
     ]
    }
   },
   {
    "box": {
     "id": "route-ui",
     "maxclass": "newobj",
     "text": "route status progress led busy kitname recvname bar barphase bardone baridle",
     "numinlets": 1,
     "numoutlets": 11,
     "outlettype": [
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      ""
     ],
     "patching_rect": [
      300,
      340,
      420,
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
      1200,
      560,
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
      560,
      169
     ]
    }
   },
   {
    "box": {
     "id": "title",
     "maxclass": "comment",
     "text": "RackForge",
     "fontsize": 14,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1206,
      602,
      80,
      20
     ],
     "presentation": 1,
     "presentation_rect": [
      6,
      2,
      80,
      20
     ],
     "textcolor": [
      1,
      0.62,
      0.15,
      1
     ],
     "fontface": 1
    }
   },
   {
    "box": {
     "id": "ver",
     "maxclass": "comment",
     "text": "v0.5.1 · plugin -> Drum Rack",
     "fontsize": 8.5,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1274,
      607,
      150,
      14
     ],
     "presentation": 1,
     "presentation_rect": [
      74,
      7,
      150,
      14
     ],
     "textcolor": [
      0.6,
      0.6,
      0.6,
      1
     ]
    }
   },
   {
    "box": {
     "id": "led",
     "maxclass": "led",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      "int"
     ],
     "patching_rect": [
      1200,
      520,
      14,
      14
     ],
     "oncolor": [
      0.35,
      0.95,
      0.35,
      1
     ],
     "ignoreclick": 1,
     "parameter_enable": 0,
     "presentation": 1,
     "presentation_rect": [
      478,
      6,
      12,
      12
     ]
    }
   },
   {
    "box": {
     "id": "l-probe",
     "maxclass": "comment",
     "text": "Probe",
     "fontsize": 9,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1692,
      604,
      60,
      14
     ],
     "presentation": 1,
     "presentation_rect": [
      492,
      4,
      60,
      14
     ],
     "textcolor": [
      0.82,
      0.82,
      0.82,
      1
     ]
    }
   },
   {
    "box": {
     "id": "l-map",
     "maxclass": "comment",
     "text": "Map (pad names)",
     "fontsize": 9,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1206,
      626,
      80,
      13
     ],
     "presentation": 1,
     "presentation_rect": [
      6,
      26,
      80,
      13
     ],
     "textcolor": [
      0.65,
      0.65,
      0.65,
      1
     ]
    }
   },
   {
    "box": {
     "id": "map",
     "maxclass": "live.menu",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      706,
      79,
      100,
      15
     ],
     "parameter_enable": 1,
     "varname": "Map",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_longname": "Map",
       "parameter_shortname": "Map",
       "parameter_type": 2,
       "parameter_enum": [
        "EZdrummer 3",
        "General MIDI",
        "Custom"
       ],
       "parameter_mmax": 2,
       "parameter_initial_enable": 1,
       "parameter_initial": [
        0
       ],
       "parameter_info": "Which note map the plugin uses: names, hi-hat choke and colours of the pads, and the notes Mapped records. Custom comes from rackforge-maps.json next to the device."
      }
     },
     "presentation": 1,
     "presentation_rect": [
      6,
      39,
      100,
      15
     ]
    }
   },
   {
    "box": {
     "id": "map-c",
     "maxclass": "newobj",
     "text": "prepend map",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      706,
      109,
      90,
      22
     ]
    }
   },
   {
    "box": {
     "id": "l-notes",
     "maxclass": "comment",
     "text": "Notes",
     "fontsize": 9,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1312,
      626,
      80,
      13
     ],
     "presentation": 1,
     "presentation_rect": [
      112,
      26,
      80,
      13
     ],
     "textcolor": [
      0.65,
      0.65,
      0.65,
      1
     ]
    }
   },
   {
    "box": {
     "id": "mode",
     "maxclass": "live.tab",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      812,
      79,
      96,
      15
     ],
     "parameter_enable": 1,
     "varname": "Notes",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_longname": "Notes",
       "parameter_shortname": "Notes",
       "parameter_type": 2,
       "parameter_enum": [
        "Mapped",
        "All"
       ],
       "parameter_mmax": 1,
       "parameter_initial_enable": 1,
       "parameter_initial": [
        0
       ],
       "parameter_info": "Mapped: only the notes of the map (DrumForge plays exactly these). All: tries all 128 notes and keeps every one that makes a sound."
      }
     },
     "num_lines_patching": 1,
     "num_lines_presentation": 1,
     "presentation": 1,
     "presentation_rect": [
      112,
      39,
      96,
      15
     ]
    }
   },
   {
    "box": {
     "id": "mode-c",
     "maxclass": "newobj",
     "text": "prepend mode",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      812,
      110,
      90,
      22
     ]
    }
   },
   {
    "box": {
     "id": "l-layers",
     "maxclass": "comment",
     "text": "Velocity layers",
     "fontsize": 9,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1206,
      660,
      80,
      13
     ],
     "presentation": 1,
     "presentation_rect": [
      6,
      60,
      80,
      13
     ],
     "textcolor": [
      0.65,
      0.65,
      0.65,
      1
     ]
    }
   },
   {
    "box": {
     "id": "layers",
     "maxclass": "live.menu",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      706,
      113,
      100,
      15
     ],
     "parameter_enable": 1,
     "varname": "Layers",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_longname": "Layers",
       "parameter_shortname": "Layers",
       "parameter_type": 2,
       "parameter_enum": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "8"
       ],
       "parameter_mmax": 6,
       "parameter_initial_enable": 1,
       "parameter_initial": [
        3
       ],
       "parameter_info": "Velocity layers per pad, each recorded at the top of its velocity zone. 4 is a good start; 6-8 for very dynamic kits."
      }
     },
     "presentation": 1,
     "presentation_rect": [
      6,
      73,
      100,
      15
     ]
    }
   },
   {
    "box": {
     "id": "layers-c",
     "maxclass": "newobj",
     "text": "prepend layers",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      706,
      143,
      90,
      22
     ]
    }
   },
   {
    "box": {
     "id": "l-rr",
     "maxclass": "comment",
     "text": "Round robins",
     "fontsize": 9,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1312,
      660,
      80,
      13
     ],
     "presentation": 1,
     "presentation_rect": [
      112,
      60,
      80,
      13
     ],
     "textcolor": [
      0.65,
      0.65,
      0.65,
      1
     ]
    }
   },
   {
    "box": {
     "id": "rr",
     "maxclass": "live.menu",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      812,
      113,
      96,
      15
     ],
     "parameter_enable": 1,
     "varname": "Round robin",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_longname": "Round robin",
       "parameter_shortname": "Round robin",
       "parameter_type": 2,
       "parameter_enum": [
        "1",
        "2",
        "3",
        "4"
       ],
       "parameter_mmax": 3,
       "parameter_initial_enable": 1,
       "parameter_initial": [
        0
       ],
       "parameter_info": "Takes per layer. Above 1 the Sampler alternates them (no machine-gun on fast double kicks), if the plugin varies its own hits."
      }
     },
     "presentation": 1,
     "presentation_rect": [
      112,
      73,
      96,
      15
     ]
    }
   },
   {
    "box": {
     "id": "rr-c",
     "maxclass": "newobj",
     "text": "prepend rr",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      812,
      143,
      90,
      22
     ]
    }
   },
   {
    "box": {
     "id": "l-len",
     "maxclass": "comment",
     "text": "Max length",
     "fontsize": 9,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1206,
      694,
      80,
      13
     ],
     "presentation": 1,
     "presentation_rect": [
      6,
      94,
      80,
      13
     ],
     "textcolor": [
      0.65,
      0.65,
      0.65,
      1
     ]
    }
   },
   {
    "box": {
     "id": "maxlen",
     "maxclass": "live.menu",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      706,
      147,
      100,
      15
     ],
     "parameter_enable": 1,
     "varname": "Max length",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_longname": "Max length",
       "parameter_shortname": "Max length",
       "parameter_type": 2,
       "parameter_enum": [
        "2 s",
        "4 s",
        "6 s",
        "10 s"
       ],
       "parameter_mmax": 3,
       "parameter_initial_enable": 1,
       "parameter_initial": [
        2
       ],
       "parameter_info": "The longest a hit may ring before it is cut (with a short fade). Cymbals and room tails want 6-10 s."
      }
     },
     "presentation": 1,
     "presentation_rect": [
      6,
      107,
      100,
      15
     ]
    }
   },
   {
    "box": {
     "id": "maxlen-c",
     "maxclass": "newobj",
     "text": "prepend maxlen",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      706,
      177,
      90,
      22
     ]
    }
   },
   {
    "box": {
     "id": "l-tail",
     "maxclass": "comment",
     "text": "Tail",
     "fontsize": 9,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1312,
      694,
      80,
      13
     ],
     "presentation": 1,
     "presentation_rect": [
      112,
      94,
      80,
      13
     ],
     "textcolor": [
      0.65,
      0.65,
      0.65,
      1
     ]
    }
   },
   {
    "box": {
     "id": "tail",
     "maxclass": "live.menu",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      812,
      147,
      48,
      15
     ],
     "parameter_enable": 1,
     "varname": "Tail",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_longname": "Tail",
       "parameter_shortname": "Tail",
       "parameter_type": 2,
       "parameter_enum": [
        "-40 dB",
        "-50 dB",
        "-60 dB",
        "-70 dB"
       ],
       "parameter_mmax": 3,
       "parameter_initial_enable": 1,
       "parameter_initial": [
        2
       ],
       "parameter_info": "A hit ends as soon as its sound has fallen this far below its peak (or down to the plugin's noise floor). -60 dB keeps the full natural tail; -40/-50 dB is quicker and gives shorter samples; -70 dB for very quiet, reverby kits."
      }
     },
     "presentation": 1,
     "presentation_rect": [
      112,
      107,
      48,
      15
     ]
    }
   },
   {
    "box": {
     "id": "tail-c",
     "maxclass": "newobj",
     "text": "prepend tail",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      812,
      177,
      90,
      22
     ]
    }
   },
   {
    "box": {
     "id": "l-dyn",
     "maxclass": "comment",
     "text": "Dynamics",
     "fontsize": 9,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1364,
      694,
      80,
      13
     ],
     "presentation": 1,
     "presentation_rect": [
      164,
      94,
      80,
      13
     ],
     "textcolor": [
      0.65,
      0.65,
      0.65,
      1
     ]
    }
   },
   {
    "box": {
     "id": "dyn",
     "maxclass": "live.numbox",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "patching_rect": [
      812,
      140,
      44,
      15
     ],
     "parameter_enable": 1,
     "varname": "Dynamics",
     "saved_attribute_attributes": {
      "valueof": {
       "parameter_longname": "Dynamics",
       "parameter_shortname": "Dynamics",
       "parameter_type": 0,
       "parameter_unitstyle": 5,
       "parameter_mmin": 0,
       "parameter_mmax": 100,
       "parameter_initial_enable": 1,
       "parameter_initial": [
        25
       ],
       "parameter_info": "How much velocity also turns each sample down within its layer (the Sampler's Vol < Vel). Used when the preset is written; Rebuild applies a new value to the last kit."
      }
     },
     "presentation": 1,
     "presentation_rect": [
      164,
      107,
      44,
      15
     ]
    }
   },
   {
    "box": {
     "id": "dyn-c",
     "maxclass": "newobj",
     "text": "prepend dyn",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      812,
      180,
      90,
      22
     ]
    }
   },
   {
    "box": {
     "id": "l-kit",
     "maxclass": "comment",
     "text": "Kit name (empty = plugin + date)",
     "fontsize": 9,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1422,
      626,
      80,
      13
     ],
     "presentation": 1,
     "presentation_rect": [
      222,
      26,
      80,
      13
     ],
     "textcolor": [
      0.65,
      0.65,
      0.65,
      1
     ]
    }
   },
   {
    "box": {
     "id": "kitname",
     "maxclass": "textedit",
     "numinlets": 1,
     "numoutlets": 4,
     "outlettype": [
      "",
      "int",
      "",
      ""
     ],
     "patching_rect": [
      1000,
      40,
      200,
      16
     ],
     "fontsize": 10,
     "lines": 1,
     "wordwrap": 0,
     "keymode": 1,
     "tabmode": 0,
     "text": "",
     "bgcolor": [
      0.1,
      0.1,
      0.1,
      1
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1
     ],
     "border": 1,
     "bordercolor": [
      0.3,
      0.3,
      0.3,
      1
     ],
     "presentation": 1,
     "presentation_rect": [
      222,
      39,
      220,
      17
     ]
    }
   },
   {
    "box": {
     "id": "kit-c",
     "maxclass": "newobj",
     "text": "prepend setname",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1000,
      70,
      100,
      22
     ]
    }
   },
   {
    "box": {
     "id": "kit-set",
     "maxclass": "newobj",
     "text": "prepend set",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1000,
      100,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "b-convert",
     "maxclass": "live.text",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "patching_rect": [
      1000,
      264,
      140,
      40
     ],
     "parameter_enable": 0,
     "varname": "b-convert",
     "text": "CONVERT",
     "mode": 0,
     "fontsize": 14,
     "fontface": 1,
     "bgcolor": [
      1,
      0.55,
      0.1,
      1
     ],
     "textcolor": [
      0.1,
      0.1,
      0.1,
      1
     ],
     "activebgcolor": [
      1,
      0.75,
      0.35,
      1
     ],
     "presentation": 1,
     "presentation_rect": [
      222,
      62,
      140,
      40
     ]
    }
   },
   {
    "box": {
     "id": "b-convert-g",
     "maxclass": "newobj",
     "text": "route bang 0",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      1100,
      264,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "b-convert-m",
     "maxclass": "message",
     "text": "convert",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1190,
      264,
      70,
      22
     ]
    }
   },
   {
    "box": {
     "id": "b-stop",
     "maxclass": "live.text",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "patching_rect": [
      1000,
      264,
      74,
      18
     ],
     "parameter_enable": 0,
     "varname": "b-stop",
     "text": "Stop",
     "mode": 0,
     "fontsize": 9,
     "presentation": 1,
     "presentation_rect": [
      368,
      62,
      74,
      18
     ]
    }
   },
   {
    "box": {
     "id": "b-stop-g",
     "maxclass": "newobj",
     "text": "route bang 0",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      1100,
      264,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "b-stop-m",
     "maxclass": "message",
     "text": "stop",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1190,
      264,
      70,
      22
     ]
    }
   },
   {
    "box": {
     "id": "b-rebuild",
     "maxclass": "live.text",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "patching_rect": [
      1000,
      308,
      74,
      18
     ],
     "parameter_enable": 0,
     "varname": "b-rebuild",
     "text": "Rebuild",
     "mode": 0,
     "fontsize": 9,
     "presentation": 1,
     "presentation_rect": [
      368,
      84,
      74,
      18
     ]
    }
   },
   {
    "box": {
     "id": "b-rebuild-g",
     "maxclass": "newobj",
     "text": "route bang 0",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      1100,
      308,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "b-rebuild-m",
     "maxclass": "message",
     "text": "rebuild",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1190,
      308,
      70,
      22
     ]
    }
   },
   {
    "box": {
     "id": "b-show",
     "maxclass": "live.text",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "patching_rect": [
      1000,
      218,
      104,
      17
     ],
     "parameter_enable": 0,
     "varname": "b-show",
     "text": "Show kit",
     "mode": 0,
     "fontsize": 9,
     "presentation": 1,
     "presentation_rect": [
      448,
      39,
      104,
      17
     ]
    }
   },
   {
    "box": {
     "id": "b-show-g",
     "maxclass": "newobj",
     "text": "route bang 0",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      1100,
      218,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "b-show-m",
     "maxclass": "message",
     "text": "reveal",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1190,
      218,
      70,
      22
     ]
    }
   },
   {
    "box": {
     "id": "b-lib",
     "maxclass": "live.text",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "patching_rect": [
      1000,
      264,
      104,
      18
     ],
     "parameter_enable": 0,
     "varname": "b-lib",
     "text": "Folder…",
     "mode": 0,
     "fontsize": 9,
     "presentation": 1,
     "presentation_rect": [
      448,
      62,
      104,
      18
     ]
    }
   },
   {
    "box": {
     "id": "b-lib-g",
     "maxclass": "newobj",
     "text": "route bang 0",
     "numinlets": 1,
     "numoutlets": 3,
     "outlettype": [
      "",
      "",
      ""
     ],
     "patching_rect": [
      1100,
      264,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "b-lib-m",
     "maxclass": "message",
     "text": "pickfolder",
     "numinlets": 2,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1190,
      264,
      70,
      22
     ]
    }
   },
   {
    "box": {
     "id": "dlg",
     "maxclass": "newobj",
     "text": "opendialog fold",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "patching_rect": [
      1300,
      400,
      100,
      22
     ]
    }
   },
   {
    "box": {
     "id": "pick-route",
     "maxclass": "newobj",
     "text": "route pickfolder",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "patching_rect": [
      1300,
      370,
      110,
      22
     ]
    }
   },
   {
    "box": {
     "id": "conform",
     "maxclass": "newobj",
     "text": "conformpath native boot",
     "numinlets": 1,
     "numoutlets": 2,
     "outlettype": [
      "",
      ""
     ],
     "patching_rect": [
      1300,
      430,
      150,
      22
     ]
    }
   },
   {
    "box": {
     "id": "pre-folder",
     "maxclass": "newobj",
     "text": "prepend folder",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1300,
      460,
      100,
      22
     ]
    }
   },
   {
    "box": {
     "id": "hint",
     "maxclass": "comment",
     "text": "Probe (MIDI Effect) goes BEFORE the plugin, RackForge AFTER it. Stop the transport, press CONVERT.",
     "fontsize": 8,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1648,
      686,
      110,
      40
     ],
     "presentation": 1,
     "presentation_rect": [
      448,
      86,
      110,
      40
     ],
     "textcolor": [
      0.55,
      0.55,
      0.55,
      1
     ],
     "linecount": 3
    }
   },
   {
    "box": {
     "id": "status",
     "maxclass": "comment",
     "text": "Loading…",
     "fontsize": 9.5,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1206,
      725,
      548,
      14
     ],
     "presentation": 1,
     "presentation_rect": [
      6,
      125,
      548,
      14
     ],
     "textcolor": [
      0.95,
      0.95,
      0.95,
      1
     ]
    }
   },
   {
    "box": {
     "id": "progress",
     "maxclass": "comment",
     "text": "",
     "fontsize": 8.5,
     "numinlets": 1,
     "numoutlets": 0,
     "patching_rect": [
      1206,
      755,
      548,
      13
     ],
     "presentation": 1,
     "presentation_rect": [
      6,
      155,
      548,
      13
     ],
     "textcolor": [
      0.6,
      0.6,
      0.6,
      1
     ]
    }
   },
   {
    "box": {
     "id": "bar",
     "maxclass": "jsui",
     "filename": "rackforge-progress-v0.5.1.js",
     "numinlets": 1,
     "numoutlets": 0,
     "outlettype": [],
     "patching_rect": [
      1300,
      200,
      548,
      14
     ],
     "varname": "rf_bar",
     "border": 0,
     "parameter_enable": 0,
     "ignoreclick": 1,
     "presentation": 1,
     "presentation_rect": [
      6,
      140,
      548,
      14
     ]
    }
   },
   {
    "box": {
     "id": "pre-bar",
     "maxclass": "newobj",
     "text": "prepend bar",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1300,
      240,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "pre-barphase",
     "maxclass": "newobj",
     "text": "prepend phase",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1390,
      240,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "pre-bardone",
     "maxclass": "newobj",
     "text": "prepend done",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1480,
      240,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "pre-baridle",
     "maxclass": "newobj",
     "text": "prepend idle",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1570,
      240,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "set-status",
     "maxclass": "newobj",
     "text": "prepend set",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1300,
      300,
      80,
      22
     ]
    }
   },
   {
    "box": {
     "id": "set-progress",
     "maxclass": "newobj",
     "text": "prepend set",
     "numinlets": 1,
     "numoutlets": 1,
     "outlettype": [
      ""
     ],
     "patching_rect": [
      1390,
      300,
      80,
      22
     ]
    }
   }
  ],
  "lines": [
   {
    "patchline": {
     "source": [
      "in",
      0
     ],
     "destination": [
      "out",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "in",
      1
     ],
     "destination": [
      "out",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "in",
      0
     ],
     "destination": [
      "rec",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "in",
      1
     ],
     "destination": [
      "rec",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "in",
      0
     ],
     "destination": [
      "absL",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "in",
      1
     ],
     "destination": [
      "absR",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "absL",
      0
     ],
     "destination": [
      "maxi",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "absR",
      0
     ],
     "destination": [
      "maxi",
      1
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "maxi",
      0
     ],
     "destination": [
      "peak",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "peak",
      0
     ],
     "destination": [
      "pre-lvl",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "v8",
      4
     ],
     "destination": [
      "outbuf",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "pre-lvl",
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
      "buf",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "v8",
      2
     ],
     "destination": [
      "rec",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "outbuf",
      1
     ],
     "destination": [
      "w-t",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "w-t",
      0
     ],
     "destination": [
      "w-m",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "w-m",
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
      "dsp",
      1
     ],
     "destination": [
      "pre-sr",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "pre-sr",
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
      3
     ],
     "destination": [
      "node",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "node",
      0
     ],
     "destination": [
      "pre-node",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "pre-node",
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
      "recv",
      0
     ],
     "destination": [
      "pre-probe",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "pre-probe",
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
      "thisdevice",
      0
     ],
     "destination": [
      "load-t",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "load-t",
      2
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
      "load-t",
      1
     ],
     "destination": [
      "dsp",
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
      "route-ui",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "route-ui",
      10
     ],
     "destination": [
      "print",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "route-ui",
      5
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
      "route-ui",
      2
     ],
     "destination": [
      "led",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "map",
      0
     ],
     "destination": [
      "map-c",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "map-c",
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
      "load-t",
      0
     ],
     "destination": [
      "map",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "mode",
      0
     ],
     "destination": [
      "mode-c",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "mode-c",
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
      "load-t",
      0
     ],
     "destination": [
      "mode",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "layers",
      0
     ],
     "destination": [
      "layers-c",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "layers-c",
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
      "load-t",
      0
     ],
     "destination": [
      "layers",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "rr",
      0
     ],
     "destination": [
      "rr-c",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "rr-c",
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
      "load-t",
      0
     ],
     "destination": [
      "rr",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "maxlen",
      0
     ],
     "destination": [
      "maxlen-c",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "maxlen-c",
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
      "load-t",
      0
     ],
     "destination": [
      "maxlen",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "tail",
      0
     ],
     "destination": [
      "tail-c",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "tail-c",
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
      "load-t",
      0
     ],
     "destination": [
      "tail",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "dyn",
      0
     ],
     "destination": [
      "dyn-c",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "dyn-c",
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
      "load-t",
      0
     ],
     "destination": [
      "dyn",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "kitname",
      0
     ],
     "destination": [
      "kit-c",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "kit-c",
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
      "route-ui",
      4
     ],
     "destination": [
      "kit-set",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "kit-set",
      0
     ],
     "destination": [
      "kitname",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-convert",
      0
     ],
     "destination": [
      "b-convert-g",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-convert-g",
      0
     ],
     "destination": [
      "b-convert-m",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-convert-g",
      2
     ],
     "destination": [
      "b-convert-m",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-convert-m",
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
      "b-stop",
      0
     ],
     "destination": [
      "b-stop-g",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-stop-g",
      0
     ],
     "destination": [
      "b-stop-m",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-stop-g",
      2
     ],
     "destination": [
      "b-stop-m",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-stop-m",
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
      "b-rebuild",
      0
     ],
     "destination": [
      "b-rebuild-g",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-rebuild-g",
      0
     ],
     "destination": [
      "b-rebuild-m",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-rebuild-g",
      2
     ],
     "destination": [
      "b-rebuild-m",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-rebuild-m",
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
      "b-show",
      0
     ],
     "destination": [
      "b-show-g",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-show-g",
      0
     ],
     "destination": [
      "b-show-m",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-show-g",
      2
     ],
     "destination": [
      "b-show-m",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-show-m",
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
      "b-lib",
      0
     ],
     "destination": [
      "b-lib-g",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-lib-g",
      0
     ],
     "destination": [
      "b-lib-m",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-lib-g",
      2
     ],
     "destination": [
      "b-lib-m",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "b-lib-m",
      0
     ],
     "destination": [
      "pick-route",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "pick-route",
      0
     ],
     "destination": [
      "dlg",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "dlg",
      0
     ],
     "destination": [
      "conform",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "conform",
      0
     ],
     "destination": [
      "pre-folder",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "pre-folder",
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
      "route-ui",
      6
     ],
     "destination": [
      "pre-bar",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "pre-bar",
      0
     ],
     "destination": [
      "bar",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "route-ui",
      7
     ],
     "destination": [
      "pre-barphase",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "pre-barphase",
      0
     ],
     "destination": [
      "bar",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "route-ui",
      8
     ],
     "destination": [
      "pre-bardone",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "pre-bardone",
      0
     ],
     "destination": [
      "bar",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "route-ui",
      9
     ],
     "destination": [
      "pre-baridle",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "pre-baridle",
      0
     ],
     "destination": [
      "bar",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "route-ui",
      0
     ],
     "destination": [
      "set-status",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "set-status",
      0
     ],
     "destination": [
      "status",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "route-ui",
      1
     ],
     "destination": [
      "set-progress",
      0
     ]
    }
   },
   {
    "patchline": {
     "source": [
      "set-progress",
      0
     ],
     "destination": [
      "progress",
      0
     ]
    }
   }
  ],
  "parameters": {
   "map": [
    "Map",
    "Map",
    0
   ],
   "mode": [
    "Notes",
    "Notes",
    0
   ],
   "layers": [
    "Layers",
    "Layers",
    0
   ],
   "rr": [
    "Round robin",
    "Round robin",
    0
   ],
   "maxlen": [
    "Max length",
    "Max length",
    0
   ],
   "tail": [
    "Tail",
    "Tail",
    0
   ],
   "dyn": [
    "Dynamics",
    "Dynamics",
    0
   ],
   "parameterbanks": {
    "0": {
     "index": 0,
     "name": "RackForge",
     "parameters": [
      "Map",
      "Notes",
      "Layers",
      "Round robin",
      "Max length",
      "Tail",
      "Dynamics",
      "-"
     ]
    }
   },
   "inherited_shortname": 1
  }
 }
}