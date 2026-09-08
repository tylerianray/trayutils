/**
 * @author tylerianray
 * @version 1.0
 */

const fs = require('node:fs');
const process = require('node:process');
const { Identifiable } = require('./Identifiable.js');

const RESET = '\x1b[0m';

const STANDARD_ANSI = [
  { name: 'black', r: 0, g: 0, b: 0, esc: '\x1b[30m' },
  { name: 'dark_red', r: 128, g: 0, b: 0, esc: '\x1b[31m' },
  { name: 'dark_green', r: 0, g: 128, b: 0, esc: '\x1b[32m' },
  { name: 'dark_yellow', r: 128, g: 128, b: 0, esc: '\x1b[33m' },
  { name: 'dark_blue', r: 0, g: 0, b: 128, esc: '\x1b[34m' },
  { name: 'dark_magenta', r: 128, g: 0, b: 128, esc: '\x1b[35m' },
  { name: 'dark_cyan', r: 0, g: 128, b: 128, esc: '\x1b[36m' },
  { name: 'gray', r: 192, g: 192, b: 192, esc: '\x1b[90m' },
  { name: 'dark_gray', r: 128, g: 128, b: 128, esc: '\x1b[37m' },
  { name: 'red', r: 255, g: 0, b: 0, esc: '\x1b[91m' },
  { name: 'green', r: 0, g: 255, b: 0, esc: '\x1b[92m' },
  { name: 'yellow', r: 255, g: 255, b: 0, esc: '\x1b[93m' },
  { name: 'blue', r: 0, g: 0, b: 255, esc: '\x1b[94m' },
  { name: 'magenta', r: 255, g: 0, b: 255, esc: '\x1b[95m' },
  { name: 'cyan', r: 0, g: 255, b: 255, esc: '\x1b[96m' },
  { name: 'white', r: 255, g: 255, b: 255, esc: '\x1b[97m' }
];

function rgbToAnsi16(r, g, b) {
  let minDistance = Infinity;
  let closestColor = null;

  for (const color of STANDARD_ANSI) {
    const dR = r - color.r;
    const dG = g - color.g;
    const dB = b - color.b;

    const distance = dR * dR + dG * dG + dB * dB;

    if (distance < minDistance) {
      minDistance = distance;
      closestColor = color;
    }
  }

  return STANDARD_ANSI[closestColor].esc;
}

function rgbToAnsi256(r, g, b) {
  let code;
  if(r === b && b === g) {
    if(r < 8) code = 16;
    else if(r > 248) code = 231;
    else code = Math.round(((r-8) / 247) * 23) + 232;
  } else {
    const rCube = Math.round((r/255)*5);
    const gCube = Math.round((g/255)*5);
    const bCube = Math.round((b/255)*5);
    code = 16 + (rCube * 36) + (gCube * 6) + bCube;
  }
  return `\x1b[38;5;${code}m`;
}

function rgbColor(writeStream, r, g, b, r2, g2, b2) {
  switch(writeStream.getColorDepth()) {
    case 24: return `\x1b[38;2;${r};${g};${b}m`;
    case 8: return rgbToAnsi256(r, g, b);
    case 4: return rgbToAnsi16(r, g, b);
    default: return `\x1b[39m`;
  }
}

class LogLevel extends Identifiable{

  #prefixes = [];
  #opener = '[';
  #closer = ']';

  #accent = [210, 210, 210];
  #accentBG;
  #text = [255, 255, 255];
  #textBG;

  #ansiAccent;
  #ansiText;

  #file;
  #filePath;
  #stream = process.stdout;

  /**
   * @typedef {Object} LogLevelOptions
   * @property {string} [prefix] - Define a prefix instead of an array, this will be overriden if prefixes is defined
   * @property {string[]} [prefixes=[]]
   * @property {string} [opener='[']
   * @property {string} [closer=']']
   * @property {int[]} [accent=[255, 255, 255]]
   * @property {int[]} [text=[255, 255, 255]]
   * @property {string} [file]
   * @property {WriteStream} [stream=process.stdout]
   */

  /**
   * @constructs LogLevel
   * @description
   * @param {string} id - The id of the LogLevel
   * @param {LogLevelOptions} options - Options for constructing this LogLevel
   */
  constructor(id, options) {
    super(id);
    if(options != undefined) {
      if(options.prefix != undefined) this.#prefixes = [options.prefix];
      if(options.prefixes != undefined) this.#prefixes = options.prefixes;
      if(options.opener != undefined) this.#opener = options.opener;
      if(options.closer != undefined) this.#closer = options.closer;
      if(options.accent != undefined) this.#accent = options.accent;
      if(options.text != undefined) this.#text = options.text;
      if(options.file != undefined) this.#filePath = options.file;
      if(options.fileStream != undefined) this.#file = options.fileStream;
      if(options.stream != undefined) this.#stream = options.stream;
    }

    if(this.#filePath != undefined && this.#file == undefined) {
      this.#file = fs.createWriteStream(this.#filePath);
    }

    this.#ansiAccent = rgbColor(this.#stream, ...this.#accent);
    this.#ansiText = rgbColor(this.#stream, ...this.#text);
    console.log(`${this.#ansiAccent}${this.getId()} ${RESET}and ${this.#ansiText}${this.getId()}`);
  }


  setOpener(opener) {
    this.#opener = opener;
  }

  setCloser(closer) {
    this.#closer = closer;
  }

  setAccent(r, g, b) {
    this.#accent = [r, g, b];
    this.#ansiAccent = rgbColor(this.#stream, r, g, b);
  }

  setText(r, g, b) {
    this.#text = [r, g, b];
    this.#ansiText = rgbColor(this.#stream, r, g, b);
  }

  async setFile(filePath) {
    if(this.#file != undefined) {
      await new Promise((res, rej) => {
        this.#file.close(() => {
          res();
        });
      });
    }

    this.#filePath = filePath;
    if(filePath == undefined) this.#file = undefined;
    else {
      try {
        this.#file = fs.createWriteStream(filePath);
      } catch(e) {}
    }
  }

  setStream(writeStream) {
    this.#stream = writeStream;
    this.#ansiAccent = rgbColor(this.#stream, ...this.#accent);
    this.#ansiText = rgbColor(this.#stream, ...this.#text);
  }

  write(...lines) {
    let accent = this.#ansiAccent;
    let text = this.#ansiText;
    for(let line of lines) {
      let raw = '';
      let colored = '';

      for(let prefix of this.#prefixes) {
        raw += `${this.#opener}${prefix}${this.#closer} `;
        colored += `${accent}${this.#opener}${RESET}${text}${prefix}${RESET}${accent}${this.#closer}${RESET} `;
      }
      raw += `${line}\n`;
      colored += `${text}${line}${RESET}\n`;

      if(this.#file != undefined) this.#file.write(raw.toString());
      if(this.#stream != undefined) this.#stream.write(colored.toString());
    }
  }

}

class Logger {

  #prefix = '@day{abbr} @months{abbr}-@day{00}-@year{0000} @hour{00}:@minute{00}:@second{00}:@millisecond{000}';
  #file;
  #stream = process.stdout;
  #fileStream;

  #logLevels = {};

  /**
   * @typedef {Object} LoggerOptions
   * @property {string} [prefix='@day{abbr} @months{abbr}-@day{00}-@year{0000} @hour{00}:@minute{00}:@second{00}:@millisecond{000}'] - Prefix in front of every message (placeholders enabled)
   * @property {Object} [file] - File path logging
   * @property {WriteStream} [stream=process.stdout] - The output stream for the log
   */

  /**
   * @constructs Logger
   * @description
   * @param {LoggerOptions} options - The options for creating this logger
   */
  constructor(options) {
    if(options != undefined) {
      if(options.prefix != undefined) this.#prefix = options.prefix;
      if(options.file != undefined) this.#file = options.file;
      if(options.stream != undefined) this.#stream = options.stream;
    }

    if(this.#file != undefined) {
      this.#fileStream = fs.createWriteStream(this.#file);
    }

    this.createLogLevel('log', { prefixes: ['#'], accent: [100, 100, 100], text: [210, 210, 210] });
    this.createLogLevel('error', { prefixes: ['!'], accent: [200, 0, 0], text: [255, 127, 127] });
    this.createLogLevel('warn', { prefixes: ['?'], accent: [200, 200, 0], text: [255, 255, 127] });
    this.createLogLevel('pass', { prefixes: ['+'], accent: [127, 255, 127], text: [0, 200, 0] });
    this.createLogLevel('fail', { prefixes: ['-'], accent: [255, 127, 127], text: [200, 0, 0] });
  }

  createLogLevel(id, options) {
    if(this.#logLevels[id] == undefined) {
      if(this.#prefix != undefined) {
        if(options.prefixes != undefined) {
          let temp = options.prefixes;
          options.prefixes = [this.#prefix, ...temp];
        } else {
          options.prefixes = [this.#prefix];
          if(options.prefix != undefined) {
            options.prefixes.push(options.prefix);
            delete options.prefix;
          }
        }
      }
      if(options.stream == undefined) options.stream = this.#stream;
      if(options.file == undefined) options.file = this.#file;
      if(options.fileStream == undefined) options.fileStream = this.#fileStream;

      let log = new LogLevel(id, options)
      this.#logLevels[log.getId()] = log;
      this[log.getId()] = (...lines) => {
        this.#logLevels[log.getId()].write(lines);
      }
    }
  }

}

module.exports = { Logger, LogLevel };
