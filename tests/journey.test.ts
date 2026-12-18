import {test} from 'node:test';
import assert from 'node:assert/strict';
import {journeyPhases,journeyStage} from '../src/features/astal/journeyPhases';
test('development chapters advance at boundaries and stay stable between them',()=>{
 for(const [weeks,id] of [[0,'newborn'],[1,'newborn'],[2,'transition'],[3,'socialisation'],[11,'socialisation'],[12,'juvenile'],[14,'juvenile'],[25,'juvenile'],[26,'adolescent'],[60,'adolescent'],[103,'adolescent'],[104,'adult'],[700,'adult']] as const) assert.equal(journeyStage(weeks).id,id);
 assert.equal(new Set(journeyPhases.map(p=>p.id)).size,6);
});
