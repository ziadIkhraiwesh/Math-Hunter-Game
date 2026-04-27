"use strict";

const Input = {
  keys: {},

  init: () => {
    document.addEventListener("keydown", (e) => {
      Input.keys[e.key] = true;
    });

    document.addEventListener("keyup", (e) => {
      Input.keys[e.key] = false;
    });
  },

  isDown: (key) => !!Input.keys[key]
};
