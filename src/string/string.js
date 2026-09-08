/**
 * @author tylerianray
 * @version 1.0
 */

const { Placeholder } = require('./Placeholder.js');
const { Identifiable } = require('../Identifiable.js');

/**
 * @description Replaces all instances of occurance with replaced
 * @param {string} occurance - The text to be replaced
 * @param {string} replace - The text to replace occurance with
 * @returns {string} A string with all occurance(s) replaced with replace(s)
 */
String.prototype.replaceAll = function(occurance, replace) {
  let result = "";
  let copy = this + "";
  for(let i = 0; i < this.length; i++) {
    let char = copy[0];
    if(copy.startsWith(occurance)) {
      result += replace;
      i += (occurance.length-1);
      copy = copy.substring(occurance.length);
    } else {
      result += char;
      copy = copy.substring(1);
    }
  }
  return result;
}

/**
 * @typedef {Object} StringPadOptions
 * @property {int} length - The desired resulting length of the string
 * @property {string} char - A non length 0 string to fill the whitespace with
 */

function pad(string, length, char = ' ', justify = String.RIGHT) {
  if(char == undefined || char.length < 1) return string;
  while(string.length < length) {
    switch(justify) {
      case String.LEFT: string = string + char; break;
      case String.CENTER: string = char + string + char; break;
      default: string = char + string; break;
    }
  }

  if(string.length > length) {
    switch(justify) {
      case String.LEFT: string = string.substring(length); break;
      case String.CENTER:
        let offset = string.length - length;
        if(offset % 2 == 1) { // Odd
          //Prioritizes left alignment
          string = string.substring(parseInt(offset/2), length);
        } else { // Even
          string = string.substring(offset/2, length);
        }
        break;
      default: console.log('Oops'); string = string.substring(string.length - length); break;
    }
  }

  return string.substring(string.length - length);
}

Object.defineProperty(String, 'LEFT', {
  get: function() {
    return '<';
  }
});

Object.defineProperty(String, 'RIGHT', {
  get: function() {
    return '>';
  }
});

Object.defineProperty(String, 'CENTER', {
  get: function() {
    return "=";
  }
});

String.prototype.pad = function(length, char=' ', justify = String.RIGHT) {
  return pad(this.valueOf(), length, char, justify);
}

function applyPlaceholders(string, ...options) {
  let result = "";

  let value = string;
  let split = [];
  if(value.includes(Placeholder.PREFIX)) {
    let split = value.split(Placeholder.PREFIX);
    for(let index in split) {
      let attempt = split[index];
      if(attempt.includes(Placeholder.OPENING) && attempt.includes(Placeholder.CLOSING)) {
        let placeholder = attempt.substring(0, attempt.indexOf('{'));
        placeholder = Identifiable.formatToValid(placeholder);
        if(Identifiable.isValid(placeholder)) {
          let registeredPlaceholder = Placeholder.get(placeholder);
          if(registeredPlaceholder != undefined) {
            let found = false;
            let temp = Placeholder.PREFIX + attempt.toLowerCase();
            for(let key in registeredPlaceholder.getKeys()) {
              let registeredKey = registeredPlaceholder.getKeys()[key];
              let pattern = `${Placeholder.PREFIX}${placeholder}${Placeholder.OPENING}${registeredKey.getId()}${Placeholder.CLOSING}`;
              if(temp.startsWith(pattern)) {
                found = true;
                attempt = attempt.substring(pattern.length-Placeholder.PREFIX.length);
                result += registeredKey.parse(...options);
              }
            }
            if(!found) result += temp;
            else result += attempt;
          } else result += Placeholder.PREFIX + attempt;
        } else result += Placeholder.PREFIX + attempt;
      } else result += attempt;
    }
  } else return value;

  return result;
}

String.prototype.applyPlaceholders = function() {
  return applyPlaceholders(this.valueOf());
}

String.prototype.toString = function() {
  if(this.valueOf().includes(Placeholder.PREFIX)) {
    return this.applyPlaceholders()
  } else {
    return this.valueOf();
  }
}
