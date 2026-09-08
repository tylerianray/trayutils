require('./src/string/string.js');
const process = require('node:process');
const { Placeholder } = require('./src/string/Placeholder.js');
const { Logger } = require('./src/Logger.js');

console.log('Testing placeholder like this new time format @day{abbro} @day{abbr} @months{abbr}-@day{00}-@year{0000} @hour{00}:@minute{00}:@second{00}:@millisecond{000} which is pretty cool cuz its just a string'.toString());
console.log('@day-utc{abbr} @month-utc{abbr}-@day-utc{00}-@year-utc{0000} @hour-utc{00}:@minute-utc{00}:@second-utc{00}:@millisecond-utc{000}'.toString());
console.log(process.stdout.getColorDepth());
console.log(process.stdout.isTTY);

console.log(`\x1b[38;2;${255};${127};${127}mTest Message\x1b[0m`)

let stream = new Logger({ file: 'log.txt' });

stream.createLogLevel('info', { prefix: '%', accent: [0, 0, 255], text: [0, 0, 200] });

console.log(`\x1b[38;2;${255};${255};${255}mTest Message\x1b[0m`);
stream.log('Test Message');
stream.error('Test Message');
stream.warn('Test Message');
stream.pass('Test Message');
stream.fail('Test Message');
stream.info('Test Message');

setInterval(() => {
  stream.log('Test Message');
}, 1000);
