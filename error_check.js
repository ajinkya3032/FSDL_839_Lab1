const { execSync } = require('child_process');
try {
  let out = execSync('npm run build', { encoding: 'utf8' });
  console.log('SUCCESS:', out);
} catch (e) {
  console.log('ERROR_STDOUT:', e.stdout);
  console.log('ERROR_STDERR:', e.stderr);
}
