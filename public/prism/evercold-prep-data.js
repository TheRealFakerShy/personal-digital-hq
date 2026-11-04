export const prepJobs = {
  bastion: { job: 'PRISM_BASTION', weapons: [40092, 49583], zh: '坚城卫', en: 'Bastion', role: '御敌', roleEn: 'Fending', reference: 'WAR', family: 'tank', shared: ['PLD', 'WAR', 'DRK', 'GNB'] },
  zephyr: { job: 'PRISM_ZEPHYR', weapons: [40094, 49585], zh: '迅风猎手', en: 'Zephyr', role: '精准', roleEn: 'Aiming', reference: 'BRD', family: 'ranged', shared: ['BRD', 'MCH', 'DNC'] },
};

export const prepLevels = Array.from({length: 11}, (_, index) => 90 + index);

const profiles = new Map(Object.values(prepJobs).map(profile => [profile.job, profile]));
export const previewJob = job => profiles.get(job);

export function addPreviewJobs(jobs) {
  const result = {...jobs};
  for (const profile of profiles.values()) {
    const reference = jobs[profile.reference];
    if (!reference) continue;
    const {role, job_type, main, modifiers, hp_modifier} = reference;
    result[profile.job] = {
      name: profile.zh, min_level: 90, max_level: 100, role, job_type, main, modifiers, hp_modifier, shield: false,
    };
  }
  return result;
}

export function sharedPrepGear(item, profile) {
  return item.equipLevel >= 90 && item.level > 1 && !item.special_bonus_code &&
    !item.bonusType && profile.shared.every(code => item.jobs.includes(code)) &&
    Object.values(item.wear_restrictions).every(Boolean);
}

export const prepSlots = {
  head: ['头部', 'Head'], body: ['身体', 'Body'], hands: ['手部', 'Hands'],
  legs: ['腿部', 'Legs'], feet: ['脚部', 'Feet'], ears: ['耳饰', 'Earrings'],
  neck: ['项链', 'Necklace'], wrists: ['手镯', 'Bracelet'],
  ring1: ['戒指一', 'Ring 1'], ring2: ['戒指二', 'Ring 2'],
};

export function getPrepCandidates(catalog, job, level) {
  const profile = Object.hasOwn(prepJobs, job) && prepJobs[job];
  if (!profile || !prepLevels.includes(level)) throw new Error('Invalid prep milestone');
  const scenario = catalog.scenario({
    job: profile.reference, character_level: level, effective_level: level,
  });
  return Object.fromEntries(Object.keys(prepSlots).map(slot => {
    const candidates = catalog.query(scenario, slot).filter(item => sharedPrepGear(item, profile));
    return [slot, candidates.map(({id, name, level, equipLevel, icon, source, unique}) =>
      ({id, name, level, equipLevel, icon, source, unique}))];
  }));
}
