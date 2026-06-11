export default {
      myVar1: [],
      myVar2: {},

      buildTree() {
          const data = Q_lawtype_3layer.data;
          if (!data || data.length === 0) {
              return [];
          }

          const level1 = {};
          for (let i = 0; i < data.length; i++) {
              const lt = data[i].law_type;
              const et = data[i].entity_type;
              const td = data[i].trade_domain;
              const cnt = data[i].cnt;

              if (!level1[lt]) {
                  level1[lt] = { total: 0, children: {} };
              }
              level1[lt].total = level1[lt].total + cnt;

              if (!level1[lt].children[et]) {
                  level1[lt].children[et] = { total: 0, tds: {} };
              }
              level1[lt].children[et].total = level1[lt].children[et].total + cnt;
              level1[lt].children[et].tds[td] = cnt;
          }

          const result = [];
          const ltKeys = Object.keys(level1).sort();
          for (let a = 0; a < ltKeys.length; a++) {
              const lt = ltKeys[a];
              const ltObj = level1[lt];

              const etChildren = [];
              const etKeys = Object.keys(ltObj.children).sort();
              for (let b = 0; b < etKeys.length; b++) {
                  const et = etKeys[b];
                  const etObj = ltObj.children[et];

                  const tdChildren = [];
                  const tdKeys = Object.keys(etObj.tds).sort();
                  for (let c = 0; c < tdKeys.length; c++) {
                      const td = tdKeys[c];
                      const cnt = etObj.tds[td];
                      tdChildren.push({
                          label: td + ' (' + cnt + ')',
                          value: lt + '||' + et + '||' + td
                      });
                  }
                  etChildren.push({
                      label: et + ' (' + etObj.total + ')',
                      value: lt + '||' + et,
                      children: tdChildren
                  });
              }
              result.push({
                  label: lt + ' (' + ltObj.total + ')',
                  value: lt,
                  children: etChildren
              });
          }
          return result;
      },

      parseFilter(selected) {
          if (!selected) {
              return { law_type: null, entity_type: null, trade_domain: null };
          }
          const parts = selected.split('||');
          return {
              law_type: parts[0] || null,
              entity_type: parts[1] || null,
              trade_domain: parts[2] || null
          };
      },

      buildWhereClause(selected) {
          if (!selected) {
              return '';
          }
          const f = this.parseFilter(selected);
          let where = '';
          if (f.law_type) {
              where += " AND law_type = '" + f.law_type.replace(/'/g, "''") + "'";
          }
          if (f.entity_type) {
              where += " AND entity_type = '" + f.entity_type.replace(/'/g, "''") + "'";
          }
          if (f.trade_domain) {
              where += " AND trade_domain = '" + f.trade_domain.replace(/'/g, "''") + "'";
          }
          return where;
      },

      addCount(data, labelKey, countKey) {
          if (!data) { return []; }
          const result = [];
          for (let i = 0; i < data.length; i++) {
              result.push({
                  value: data[i][labelKey],
                  label: data[i][labelKey] + ' (' + data[i][countKey] + ')'
              });
          }
          return result;
      },
      buildFullWhere(treeSelected, params) {
          let where = this.buildWhereClause(treeSelected);
          if (!params) { return where; }

          const cfg = fieldMaps.filters;
          for (let i = 0; i < cfg.length; i++) {
              const f = cfg[i];
              const val = params[f.param];
              if (!val) { continue; }
              const valArr = Array.isArray(val) ? val : [val];
              if (valArr.length === 0) { continue; }

              if (f.type === 'in') {
                  where += " AND " + f.field + " IN ('" + val.map(function(v) { return v.replace(/'/g, "''"); }).join("','") + "')";
              }

              if (f.type === 'mapped_in') {
                  const orig = fieldMaps.expand(val);
                  where += " AND " + f.field + " IN ('" + orig.map(function(v) { return v.replace(/'/g, "''"); }).join("','") + "')";
              }

              if (f.type === 'search') {
                  const kw = val.replace(/'/g, "''");
                  const parts = [];
                  for (let j = 0; j < f.searchFields.length; j++) {
                      parts.push(f.searchFields[j] + " LIKE '%" + kw + "%'");
                  }
                  where += " AND (" + parts.join(" OR ") + ")";
              }
          }

          return where;
      },
	    safeVal(val) {
          if (!val || val === '' || val === 'null' || val === 'NULL') {
              return 'NULL';
          }
          return "'" + val.replace(/'/g, "''") + "'";
      },
	    showVal(val) {
          if (!val || val === 'null' || val === 'NULL' || val === null) {
              return '';
          }
          return val;
      }
  };