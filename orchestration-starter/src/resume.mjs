import { schedule, wait } from './states.mjs';

export function chooseNext(state) {
    return state.approval ? schedule(state.draftVersion) : wait('approval_required');
}
