const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('script.js', 'utf8').split('const form = byId(\'demoForm\');')[1].split('const catalog =')[0];
async function run(response, expected) {
  const handlers = {};
  const button = {disabled:false}, status = {textContent:''};
  let reset = false, sent;
  const form = {
    querySelector:() => button, addEventListener:(name, fn) => handlers[name] = fn,
    reportValidity:() => true, reset:() => {reset = true;}
  };
  const context = {
    byId:id => id === 'demoForm' ? form : status,
    FormData:class { *[Symbol.iterator]() {yield ['name','Test']; yield ['email','test@example.com'];} },
    fetch:async (url, options) => {sent = {url, options}; assert.equal(button.disabled,true); return response;}
  };
  vm.runInNewContext("const form = byId('demoForm');" + source, context);
  await handlers.submit({preventDefault() {}});
  assert.equal(button.disabled,false);
  assert.equal(sent.options.method,'POST');
  assert.equal(JSON.parse(sent.options.body).email,'test@example.com');
  assert.match(status.textContent,expected);
  assert.equal(reset,response.ok && response.success === true);
}
(async () => {
  await run({ok:true,success:true,json:async()=>({success:'true'})},/submitted/);
  await run({ok:false,json:async()=>({success:false})},/could not/);
  console.log('Demo form success and failure tests passed.');
})().catch(error => {console.error(error); process.exitCode=1;});
