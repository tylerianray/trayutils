/**
 * @author tylerianray
 * @version 1.0
 */

const VALID_CHARS = [
  'a', 'b', 'c', 'd', 'e', 'f', 'g',
  'h', 'i', 'j', 'k', 'l', 'm', 'n',
  'o', 'p', 'q', 'r', 's', 't', 'u',
  'v', 'w', 'x', 'y', 'z', '_', '-',
  '1', '2', '3', '4', '5', '6', '7',
  '8', '9', '0', '%', '#', '$', '+',
  '=', '*', '^', '!'
];

const REPLACE_CHARS = {};

class Identifiable {

  #identifier;

  /**
   * @constructs Identifiable
   * @description Constructs a new identifier
   *
   * @param {string} identifier - The id of the new identifiable
   *
   * @throws When identifier is undefined
   */
  constructor(identifier) {
    if(identifier != undefined) {
      if(typeof identifier === 'string') {
        let valid = Identifiable.formatToValid(identifier);
        if(valid.length > 0) {
          this.#identifier = valid;
        } else throw(`Validated identifier length was 0`);
      } else  throw('Identifier is not a string');
    } else throw('Identifier is undefined');
  }

  getId() {
    return this.#identifier;
  }

  /**
   * @description Checks whether an identifier is valid
   * @param {string} identifier - The id to validate
   * @returns {boolean} True if the identifier is valid, false if not
   */
  static isValid(identifier) {
    if(identifier != undefined) {
      identifier = identifier.toLowerCase();
      for(let char of identifier) {
        if(!VALID_CHARS.includes(char)) return false;
      }
      return (identifier.trim().length == identifier.length);
    }
    return false;
  }

  /**
   * @description Formats an identifier to be valid
   * @param {string} identifier - The id to modify (if needed)
   * @returns {string} The modified identifier that is valid
   */
  static formatToValid(identifier) {
    let result;
    if(identifier != undefined) {
      result = "";
      identifier = identifier.toLowerCase();
      identifier = identifier.trim();
      identifier = identifier.replaceAll(" ", "_");

      for(let char of identifier) {
        if(VALID_CHARS.includes(char)) result += char;
      }
    }
    return result;
  }

}

module.exports = { Identifiable };
