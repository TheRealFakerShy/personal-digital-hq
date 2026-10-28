/* MIT: Copyright (c) 2018 - 2021 Asvel. Adapted sharing codec; see ../NOTICE.txt. */
import * as base62 from './base62.mjs';
const reverseMapping = (map) => {
    const ret = {};
    for (let index = 0; index < map.length; index++) {
        ret[map[index]] = index;
    }
    return ret;
};
const jobDecode = [
    { job: 'PLD', statDecode: ['CRT', 'DET', 'DHT', 'SKS', 'TEN'] },
    { job: 'WAR', statDecode: ['CRT', 'DET', 'DHT', 'SKS', 'TEN'] },
    { job: 'DRK', statDecode: ['CRT', 'DET', 'DHT', 'SKS', 'TEN'] },
    { job: 'GNB', statDecode: ['CRT', 'DET', 'DHT', 'SKS', 'TEN'] },
    { job: 'WHM', statDecode: ['CRT', 'DET', 'DHT', 'SPS', 'PIE'] },
    { job: 'SCH', statDecode: ['CRT', 'DET', 'DHT', 'SPS', 'PIE'] },
    { job: 'AST', statDecode: ['CRT', 'DET', 'DHT', 'SPS', 'PIE'] },
    { job: 'SGE', statDecode: ['CRT', 'DET', 'DHT', 'SPS', 'PIE'] },
    { job: 'MNK', statDecode: ['CRT', 'DET', 'DHT', 'SKS'] },
    { job: 'DRG', statDecode: ['CRT', 'DET', 'DHT', 'SKS'] },
    { job: 'NIN', statDecode: ['CRT', 'DET', 'DHT', 'SKS'] },
    { job: 'SAM', statDecode: ['CRT', 'DET', 'DHT', 'SKS'] },
    { job: 'RPR', statDecode: ['CRT', 'DET', 'DHT', 'SKS'] },
    { job: 'VPR', statDecode: ['CRT', 'DET', 'DHT', 'SKS'] },
    { job: 'BRD', statDecode: ['CRT', 'DET', 'DHT', 'SKS'] },
    { job: 'MCH', statDecode: ['CRT', 'DET', 'DHT', 'SKS'] },
    { job: 'DNC', statDecode: ['CRT', 'DET', 'DHT', 'SKS'] },
    { job: 'BLM', statDecode: ['CRT', 'DET', 'DHT', 'SPS'] },
    { job: 'SMN', statDecode: ['CRT', 'DET', 'DHT', 'SPS'] },
    { job: 'RDM', statDecode: ['CRT', 'DET', 'DHT', 'SPS'] },
    { job: 'PCT', statDecode: ['CRT', 'DET', 'DHT', 'SPS'] },
    { job: 'BLU', statDecode: ['CRT', 'DET', 'DHT', 'SPS'] },
    { job: 'CRP', statDecode: ['CMS', 'CRL', 'CP'] },
    { job: 'BSM', statDecode: ['CMS', 'CRL', 'CP'] },
    { job: 'ARM', statDecode: ['CMS', 'CRL', 'CP'] },
    { job: 'GSM', statDecode: ['CMS', 'CRL', 'CP'] },
    { job: 'LTW', statDecode: ['CMS', 'CRL', 'CP'] },
    { job: 'WVR', statDecode: ['CMS', 'CRL', 'CP'] },
    { job: 'ALC', statDecode: ['CMS', 'CRL', 'CP'] },
    { job: 'CUL', statDecode: ['CMS', 'CRL', 'CP'] },
    { job: 'MIN', statDecode: ['GTH', 'PCP', 'GP'] },
    { job: 'BTN', statDecode: ['GTH', 'PCP', 'GP'] },
    { job: 'FSH', statDecode: ['GTH', 'PCP', 'GP'] },
    { job: 'BST', statDecode: ['CRT', 'DET', 'DHT', 'SKS'] },
];
const jobEncode = {};
for (let index = 0; index < jobDecode.length; index++) {
    const item = jobDecode[index];
    const statEncode = reverseMapping(item.statDecode);
    jobEncode[item.job] = { index, statEncode };
}
const jobLevelDecode = [50, 60, 70, 80, 90, 100];
const jobLevelEncode = reverseMapping(jobLevelDecode);
var GearType;
(function (GearType) {
    GearType[GearType["Special"] = 6] = "Special";
    GearType[GearType["Customizable"] = 7] = "Customizable";
})(GearType || (GearType = {}));
const specialGearDecode = [
    10337, 10338, 10339, 10340, 10341, 10342, 10343, 10344,
    17726,
];
const specialGearEncode = reverseMapping(specialGearDecode);
class Ranges {
    constructor() {
        this.version = 77;
        this.job = 0;
        this.jobLevel = 0;
        this.syncLevel = 0;
        this.gearType = 0;
        this.gearId = 0;
        this.materiaSlot = 0;
        this.materiaStat = 0;
        this.materiaGrade = 0;
        this.specialGear = 0;
        this.customStat = 0;
        this._version = 4;
    }
    useVersion(version) {
        this._version = version;
        if (version >= 5) {
            this.job = 33;
            this.jobLevel = 6;
            this.syncLevel = 800;
            this.gearType = 8;
            this.gearId = 60000;
            this.materiaSlot = 6;
            this.materiaGrade = 12;
            this.specialGear = 9;
            this.customStat = 1001;
        }
        if (version >= 6) {
            this.job += 1;
        }
    }
    useJob(job) {
        this.materiaStat = jobDecode[jobEncode[job].index].statDecode.length;
    }
}
export function stringify({ job, jobLevel, syncLevel, gears }) {
    var _a;
    const version = 5;
    const ranges = new Ranges();
    ranges.useVersion(version);
    ranges.useJob(job);
    const { statEncode } = jobEncode[job];
    const { statDecode } = jobDecode[jobEncode[job].index];
    const gearTypeEncode = [];
    const materiaEncode = [];
    let hasInvalidMateria = false;
    materiaEncode[ranges.materiaGrade] = [];
    for (const { id, materias, customStats } of gears) {
        if (id in specialGearEncode) {
            gearTypeEncode[GearType.Special] = 1;
        }
        else if (customStats !== undefined) {
            gearTypeEncode[GearType.Customizable] = 1;
        }
        else {
            gearTypeEncode[materias.length] = 1;
            for (const materia of materias) {
                if (materia !== null && statEncode[materia[0]] !== undefined) {
                    _a = materia[1];
                    materiaEncode[_a] ??= [];
                    materiaEncode[materia[1]][statEncode[materia[0]]] = 1;
                }
                else {
                    hasInvalidMateria = true;
                }
            }
        }
    }
    let gearTypeRange = 0;
    for (let i = 0; i < ranges.gearType; i++) {
        if (gearTypeEncode[i] !== undefined) {
            gearTypeEncode[i] = gearTypeRange;
            gearTypeRange += 1;
        }
    }
    let materiaRange = 0;
    for (let grade = ranges.materiaGrade; grade >= 1; grade--) {
        if (materiaEncode[grade] === undefined)
            continue;
        for (let statIndex = 0; statIndex < ranges.materiaStat; statIndex++) {
            if (materiaEncode[grade][statIndex] !== undefined) {
                materiaEncode[grade][statIndex] = materiaRange;
                materiaRange += 1;
            }
        }
    }
    if (hasInvalidMateria) {
        materiaRange += 1;
    }
    let minMateriaGrade = 0;
    while (!hasInvalidMateria && materiaEncode[minMateriaGrade] === undefined)
        minMateriaGrade++;
    const gearCodes = [];
    const specialGears = [];
    for (const { id, materias, customStats } of gears) {
        if (!(id > 0)) {
            console.warn(`share.stringify: gear id ${id} invalid.`);
            continue;
        }
        if (id in specialGearEncode) {
            specialGears.push(id);
        }
        else {
            const materiaCodes = [];
            for (const materia of materias) {
                materiaCodes.push(materia === null || statEncode[materia[0]] === undefined
                    ? materiaRange - 1
                    : materiaEncode[materia[1]][statEncode[materia[0]]]);
            }
            gearCodes.push({ id, materias: materiaCodes, customStats });
        }
    }
    if (gearCodes.length === 0 && specialGears.length === 0)
        return '';
    let ringIndex = gearCodes.length - 1;
    while (gearCodes[ringIndex]?.materias.length === 0)
        ringIndex--;
    const ringsInversed = gearCodes[ringIndex - 1]?.id > gearCodes[ringIndex]?.id;
    gearCodes.sort((a, b) => a.id - b.id);
    let gearIdDeltaRange = 0;
    for (let i = 1; i < gearCodes.length; i++) {
        const delta = gearCodes[i].id - gearCodes[i - 1].id;
        if (delta > gearIdDeltaRange) {
            gearIdDeltaRange = delta;
        }
    }
    gearIdDeltaRange += 1;
    let gearIdDeltaDirection = 1;
    if (gearCodes.length > 1) {
        if (gearIdDeltaRange >= gearCodes[0].id ||
            gearCodes[1].id - gearCodes[0].id < gearCodes[gearCodes.length - 1].id - gearCodes[gearCodes.length - 2].id) {
            gearIdDeltaDirection = -1;
            gearCodes.reverse();
        }
        if (gearCodes[gearCodes.length - 1].id - gearCodes[gearCodes.length - 2].id ===
            gearIdDeltaDirection * (gearIdDeltaRange - 1)) {
            gearIdDeltaRange += 1;
        }
    }
    let result = 0n;
    const write = (value, range) => {
        result = result * BigInt(range) + BigInt(value < range ? value : range - 1);
    };
    const writeBoolean = (value) => write(value ? 1 : 0, 2);
    for (let i = gearCodes.length - 1; i >= 0; i--) {
        const { id, materias, customStats } = gearCodes[i];
        if (i > 0) {
            const delta = (id - gearCodes[i - 1].id) * gearIdDeltaDirection;
            write(delta + (i === gearCodes.length - 1 ? 1 : 0), gearIdDeltaRange);
        }
        else {
            writeBoolean(ringsInversed);
            writeBoolean(gearIdDeltaDirection === 1);
            write(gearIdDeltaRange, id);
            write(id, ranges.gearId);
        }
        if (customStats !== undefined) {
            for (let i = statDecode.length - 1; i >= 0; i--) {
                write(customStats[statDecode[i]] ?? 0, ranges.customStat);
            }
        }
        else {
            for (let i = materias.length - 1; i >= 0; i--) {
                write(materias[i], materiaRange);
            }
        }
        write(gearTypeEncode[customStats === undefined ? materias.length : GearType.Customizable], gearTypeRange);
    }
    for (const id of specialGears) {
        write(specialGearEncode[id], ranges.specialGear);
        write(gearTypeEncode[GearType.Special], gearTypeRange);
    }
    for (let grade = minMateriaGrade; grade <= ranges.materiaGrade; grade++) {
        if (grade === 0)
            continue;
        for (let statIndex = ranges.materiaStat - 1; statIndex >= 0; statIndex--) {
            writeBoolean(materiaEncode[grade]?.[statIndex] !== undefined);
        }
    }
    write(minMateriaGrade, ranges.materiaGrade + 1);
    for (let i = ranges.gearType - 1; i >= 0; i--) {
        writeBoolean(gearTypeEncode[i] !== undefined);
    }
    if (syncLevel !== undefined || jobLevel !== jobLevelDecode[ranges.jobLevel - 1]) {
        write(syncLevel ?? 0, ranges.syncLevel);
        write(jobLevelEncode[jobLevel], ranges.jobLevel);
        writeBoolean(true);
    }
    else {
        writeBoolean(false);
    }
    write(jobEncode[job].index, ranges.job);
    write(version, ranges.version);
    return base62.encode(result);
}
export function parse(s) {
    let input = base62.decode(s);
    const read = (range) => {
        const rangeBI = BigInt(range);
        const ret = input % rangeBI;
        input = input / rangeBI;
        return Number(ret);
    };
    const readBoolean = () => read(2) === 1;
    const ranges = new Ranges();
    const version = read(ranges.version);
    if (version < 4)
        return 'shb';
    if (version < 5)
        return 'ew';
    ranges.useVersion(version);
    const { job, statDecode } = jobDecode[read(ranges.job)];
    ranges.useJob(job);
    const synced = readBoolean();
    const jobLevel = jobLevelDecode[synced ? read(ranges.jobLevel) : ranges.jobLevel - 1];
    const syncLevel = synced && read(ranges.syncLevel) || undefined;
    const gearTypeDecode = [];
    for (let i = 0; i < ranges.gearType; i++) {
        if (readBoolean()) {
            gearTypeDecode.push(i);
        }
    }
    const minMateriaGrade = read(ranges.materiaGrade + 1);
    const materiaDecode = [];
    for (let grade = ranges.materiaGrade; grade >= minMateriaGrade; grade--) {
        if (grade === 0)
            continue;
        for (let statIndex = 0; statIndex < ranges.materiaStat; statIndex++) {
            if (readBoolean()) {
                materiaDecode.push([statDecode[statIndex], grade]);
            }
        }
    }
    if (minMateriaGrade === 0) {
        materiaDecode.push(null);
    }
    const gears = [];
    let gearIdDeltaRange = 0;
    let gearIdDeltaDirection = 0;
    let ringsInversed = false;
    let id = -1;
    let decodedCount = 0;
    while (input !== 0n) {
        if (++decodedCount > 40)
            throw new Error('Invalid or excessive shared equipment');
        const gearType = gearTypeDecode[read(gearTypeDecode.length)];
        const materias = [];
        let customStats;
        if (gearType === GearType.Special) {
            const id = specialGearDecode[read(ranges.specialGear)];
            gears.push({ id, materias });
            continue;
        }
        if (gearType === GearType.Customizable) {
            customStats = {};
            for (const stat of statDecode) {
                const value = read(ranges.customStat);
                if (value > 0) {
                    customStats[stat] = value;
                }
            }
        }
        else {
            for (let i = 0; i < gearType; i++) {
                materias[i] = materiaDecode[read(materiaDecode.length)];
            }
        }
        if (id === -1) {
            id = read(ranges.gearId);
            gearIdDeltaRange = read(id);
            gearIdDeltaDirection = readBoolean() ? 1 : -1;
            ringsInversed = readBoolean();
        }
        else {
            id += (read(gearIdDeltaRange) - (input === 0n ? 1 : 0)) * gearIdDeltaDirection;
        }
        gears.push({ id: id, materias, customStats });
    }
    if (ringsInversed !== (gearIdDeltaDirection === -1)) {
        gears.reverse();
    }
    return { job, jobLevel, syncLevel, gears };
}
