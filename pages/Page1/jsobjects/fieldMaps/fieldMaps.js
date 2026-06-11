export default {
      myVar1: [],
      myVar2: [],

      // ==========================================
      // 1. 值映射表（原始值 → 合并显示标签）
      // 以后加新字段映射，只在这里加
      // ==========================================
      maps: {
          effectiveness: {
              '已失效': '废止或失效',
              '已废止': '废止或失效',
						  '废止或失效': '废止或失效',
              '已修订': '已修改',
              '已修改': '已修改',
              '已修正': '已修改'
          },
				  efficacy_rank: {
						  '法律法规': '法律'
					}
      },

      // ==========================================
      // 2. 筛选配置表（加筛选 = 在这里加一行）
      // field: 数据库列名
      // param: 调用时传的参数名
      // type: 'in' 普通多选 | 'mapped_in' 映射多选 | 'search' 模糊搜索
      // searchFields: 只对 type='search' 有效
      // ==========================================
      filters: [
          { field: 'issuing_authority', param: 'authorities', type: 'in' },
          { field: 'effectiveness', param: 'effectivenessMapped', type: 'mapped_in' },
          { field: 'title', param: 'searchText', type: 'search', searchFields: ['title', 'document_number','law_id','document_number'] },
				  { field: 'efficacy_rank', param: 'efficacyRank', type: 'mapped_in'}
      ],

      // ==========================================
      // 3. applyMap：原始数据 → 带数量的下拉选项
      // 用法: fieldMaps.applyMap(q_effectiveness.data, 'effectiveness', 'cnt', 'effectiveness')
      // ==========================================
      applyMap(rawData, valueKey, countKey, mapName) {
          if (!rawData) { return []; }
          const map = this.maps[mapName] || {};
          const merged = {};
          for (let i = 0; i < rawData.length; i++) {
              const rawVal = rawData[i][valueKey];
              const cnt = rawData[i][countKey] || 0;
              const label = map[rawVal] || rawVal;
              if (!merged[label]) {
                  merged[label] = { valueSet: new Set(), total: 0 };
              }
              merged[label].valueSet.add(rawVal);
              merged[label].total = merged[label].total + cnt;
          }
          const result = [];
          const keys = Object.keys(merged).sort();
          for (let j = 0; j < keys.length; j++) {
              const m = merged[keys[j]];
              result.push({
                  label: keys[j] + ' (' + m.total + ')',
                  value: Array.from(m.valueSet).join(',')
              });
          }
          return result;
      },

      // ==========================================
      // 4. expand：把映射合并值展开为原始值列表
      // ['已失效,已废止'] → ['已失效', '已废止']
      // ==========================================
      expand(mappedValues) {
          if (!mappedValues) { return []; }
          const result = [];
          for (let i = 0; i < mappedValues.length; i++) {
              const parts = mappedValues[i].split(',');
              for (let j = 0; j < parts.length; j++) {
                  const v = parts[j].trim();
                  if (v) { result.push(v); }
              }
          }
          return result;
      },
	    getMappedValue(rawVal, mapName) {
          if (!rawVal) { return ''; }
          const map = this.maps[mapName];
          if (!map) { return rawVal; }
          const targetLabel = map[rawVal] || rawVal;
          const labelToOrig = {};
          const keys = Object.keys(map);
          for (let i = 0; i < keys.length; i++) {
              const k = keys[i];
              const lbl = map[k];
              if (!labelToOrig[lbl]) { labelToOrig[lbl] = []; }
              labelToOrig[lbl].push(k);
          }
          if (labelToOrig[targetLabel]) {
              return labelToOrig[targetLabel].join(',');
          }
          return rawVal;
      },
	    pickOriginal(mappedVal) {
          if (!mappedVal) { return ''; }
          const parts = mappedVal.split(',');
          return parts[0].trim();
      }
  };