import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {runPhase01Tests} from './bridge-phase-01.mjs';
test('Phase 01 native Character transfer, cancellation and uncertain outcomes',async()=>{
 const section=JSON.parse(await readFile(new URL('./fixtures/character-native-phase01.json',import.meta.url),'utf8'));
 console.log('Checks passed:',await runPhase01Tests(section));
});
