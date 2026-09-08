/**
 * @author tylerianray
 * @version 1.0
 */

const { Identifiable } = require('../Identifiable.js');
const process = require('node:process');

class Key extends Identifiable {

  #parser;
  #placeholder;

  /**
   * @constructs Key
   * @description Constructs a new key that can be used with @placeholder{identifier} in strings
   *
   * @param {string} id - The unique id of this key
   * @param {function} parser - The function to run when parsing this key
   * @param {Placeholder} placeholder - The parent placeholder class
   */
  constructor(identifier, parser, placeholder) {
    super(identifier);
    this.#parser = parser;
    this.#placeholder = placeholder;
  }

  parse(...options) {
    return this.#parser(...options);
  }

  toString() {
    return `${Placeholder.PREFIX}${this.#placeholder.getId()}${Placeholder.OPENING}${this.getId()}${Placeholder.CLOSING}`;
  }

}

class Placeholder extends Identifiable {

  static ALL = {};
  static ALIASES = {};
  #keys = {};

  /**
   * @constructs Placeholder
   * @description Constructs a new placeholder that can be used in a string with '@identifier{key}'
   *
   * @param {PlaceholderOptions} options - The options for this new placeholder category
   *
   * @throws When options are not defined
   * @throws When options.id is not defined
   * @throws If the placeholder identifier is already created
   */
  constructor(identifier, ...aliases) {
    super(identifier);

    if(Placeholder.ALL[this.getId()] != undefined) throw(`Placeholder id already registered '${Placeholder.PREFIX + this.getId()}'`);
    if(Placeholder.ALIASES[this.getId()] != undefined) throw(`Placeholder id already registered as an alias '${Placeholder.PREFIX + this.getId()}' for '${Placeholder.PREFIX + Placeholder.ALIASES[this.getId()]}'`);

    for(let id of aliases) {
      id = Identifiable.formatToValid(id);
      if(Placeholder.ALL[id] != undefined) throw(`Alias id already registered as placeholder '${Placeholder.PREFIX + this.getId()}'`);
      if(Placeholder.ALIASES[id] != undefined) throw(`Alias id already registered as alias '${Placeholder.PREFIX + id}' for '${Placeholder.PREFIX + Placeholder.ALIASES[id]}'`);
      Placeholder.ALIASES[id] = this.getId();
    }

    Placeholder.ALL[this.getId()] = this;
  }

  getKeys() {
    return this.#keys;
  }

  /**
   *
   *
   * @throws When key is already created for this placeholder
   */
  addKey(identifier, parser) {
    let valid = Identifiable.formatToValid(identifier);
    if(this.#keys[valid] == undefined) {
      try {
        let key = new Key(valid, parser, this);
        this.#keys[valid] = key;
      } catch(e) {
        console.error(e);
      }
    } else throw(`Key with identifier '${valid}' already registered to '${this.getId()}'`);
    return this;
  }

  static get PREFIX() {
    return '@'
  }

  static get OPENING() {
    return '{'
  }

  static get CLOSING() {
    return '}';
  }

  static get(identifier) {
    let result;
    identifier = identifier.toLowerCase();
    if(Placeholder.ALIASES[identifier] != undefined) result = Placeholder.ALL[Placeholder.ALIASES[identifier]];
    else result = Placeholder.ALL[identifier];
    return result;
  }

}

/**
 * Registering built-in placeholders
 */

// Months
const MONTHS = [ 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December' ];

new Placeholder('month', 'months')
  .addKey('0', () => { return (( new Date().getMonth()+1 ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getMonth()+1 ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( new Date().getMonth()+1 ) + ""); })
  .addKey('name', () => { return ( MONTHS[new Date().getMonth()] + ""); })
  .addKey('abbr', () => { return ( MONTHS[new Date().getMonth()] + "").substring(0, 3); });

new Placeholder('month-utc', 'months-utc')
  .addKey('0', () => { return (( new Date().getUTCMonth()+1 ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getUTCMonth()+1 ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( new Date().getUTCMonth()+1 ) + ""); })
  .addKey('name', () => { return ( MONTHS[new Date().getUTCMonth()] + ""); })
  .addKey('abbr', () => { return ( MONTHS[new Date().getUTCMonth()] + "").substring(0, 3); });

// Days and Dates
const DAYS = [ 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday' ];
const DAYS_S_ABBR = [ 'U', 'M', 'T', 'W', 'R', 'F', 'S' ];

new Placeholder('day', 'days')
  .addKey('0', () => { return (( new Date().getDate()+1 ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getDate()+1 ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( new Date().getDate()+1 ) + ""); })
  .addKey('name', () => { return ( DAYS[new Date().getDay()] + ""); })
  .addKey('abbr', () => { return ( DAYS[new Date().getDay()] + "").substring(0, 3); });
new Placeholder('date', 'dates')
  .addKey('0', () => { return (( new Date().getDate()+1 ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getDate()+1 ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( new Date().getDate()+1 ) + ""); })
  .addKey('name', () => { return ( DAYS[new Date().getDay()] + ""); })
  .addKey('abbr', () => { return ( DAYS[new Date().getDay()] + "").substring(0, 3); });
new Placeholder('day-utc', 'days-utc')
  .addKey('0', () => { return (( new Date().getUTCDate()+1 ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getUTCDate()+1 ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( new Date().getUTCDate()+1 ) + ""); })
  .addKey('name', () => { return ( DAYS[new Date().getUTCDay()] + ""); })
  .addKey('abbr', () => { return ( DAYS[new Date().getUTCDay()] + "").substring(0, 3); });
new Placeholder('date-utc', 'dates-utc')
  .addKey('0', () => { return (( new Date().getUTCDate()+1 ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getUTCDate()+1 ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( new Date().getUTCDate()+1 ) + ""); })
  .addKey('name', () => { return ( DAYS[new Date().getUTCDay()] + ""); })
  .addKey('abbr', () => { return ( DAYS[new Date().getUTCDay()] + "").substring(0, 3); });

//Years
new Placeholder('year', 'years')
  .addKey('0', () => { return (( new Date().getFullYear() ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getFullYear() ) + "").pad(2, '0'); })
  .addKey('000', () => { return (( new Date().getFullYear() ) + "").pad(3, '0'); })
  .addKey('0000', () => { return (( new Date().getFullYear() ) + "").pad(4, '0'); })
  .addKey('#', () => { return (( new Date().getFullYear() ) + ""); });
new Placeholder('year-utc', 'years-utc')
  .addKey('0', () => { return (( new Date().getUTCFullYear() ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getUTCFullYear() ) + "").pad(2, '0'); })
  .addKey('000', () => { return (( new Date().getUTCFullYear() ) + "").pad(3, '0'); })
  .addKey('0000', () => { return (( new Date().getUTCFullYear() ) + "").pad(4, '0'); })
  .addKey('#', () => { return (( new Date().getUTCFullYear() ) + ""); });

// Hours
function getHour(utc = false) {
  let date = new Date();
  let result = parseInt(utc?date.getUTCHours():date.getHours());
  if(result > 12) result -= 12;
  return (result == 0 ? 12:result);
}

function get24Hour(utc = false) {
  let date = new Date();
  return parseInt(utc?date.getUTCHours():date.getHours());
}

new Placeholder('hour', 'hours')
  .addKey('0', () => { return (( getHour() ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( getHour() ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( getHour() ) + ""); })
  .addKey('meridiem', () => { return ( new Date().getHours() < 12? 'AM':'PM' ); })
  .addKey('ampm', () => { return ( new Date().getHours() < 12? 'AM':'PM' ); });
new Placeholder('24hour', '24hours')
  .addKey('0', () => { return (( get24Hour() ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( get24Hour() ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( get24Hour() ) + ""); });

new Placeholder('hour-utc', 'hours-utc')
  .addKey('0', () => { return (( getHour(true) ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( getHour(true) ) + "").pad(2, '0'); })
  .addKey('meridiem', () => { return ( new Date().getUTCHours() < 12? 'am':'pm' ); })
  .addKey('ampm', () => { return ( new Date().getUTCHours() < 12? 'am':'pm' ); })
  .addKey('#', () => { return (( getHour(true) ) + ""); });
new Placeholder('24hour-utc', '24hours-utc')
  .addKey('0', () => { return (( get24Hour()(true) ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( get24Hour()(true) ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( get24Hour()(true) ) + ""); });

// Minutes
new Placeholder('minute', 'minutes')
  .addKey('0', () => { return (( new Date().getMinutes() ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getMinutes() ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( new Date().getMinutes() ) + ""); })
new Placeholder('minute-utc', 'minutes-utc')
  .addKey('0', () => { return (( new Date().getUTCMinutes() ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getUTCMinutes() ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( new Date().getUTCMinutes() ) + ""); })

// Seconds
new Placeholder('second', 'seconds')
  .addKey('0', () => { return (( new Date().getSeconds() ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getSeconds() ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( new Date().getSeconds() ) + ""); });
new Placeholder('second-utc', 'seconds-utc')
  .addKey('0', () => { return (( new Date().getUTCSeconds() ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getUTCSeconds() ) + "").pad(2, '0'); })
  .addKey('#', () => { return (( new Date().getUTCSeconds() ) + ""); });

// Milliseconds
new Placeholder('millisecond', 'milliseconds', 'ms')
  .addKey('0', () => { return (( new Date().getMilliseconds() ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getMilliseconds() ) + "").pad(2, '0'); })
  .addKey('000', () => { return (( new Date().getMilliseconds() ) + "").pad(3, '0'); })
  .addKey('#', () => { return (( new Date().getMilliseconds() ) + ""); });
new Placeholder('millisecond-utc', 'milliseconds-utc', 'ms-utc')
  .addKey('0', () => { return (( new Date().getUTCMilliseconds() ) + "").pad(1, '0'); })
  .addKey('00', () => { return (( new Date().getUTCMilliseconds() ) + "").pad(2, '0'); })
  .addKey('000', () => { return (( new Date().getUTCMilliseconds() ) + "").pad(3, '0'); })
  .addKey('#', () => { return (( new Date().getUTCMilliseconds() ) + ""); });

module.exports = { Placeholder };
