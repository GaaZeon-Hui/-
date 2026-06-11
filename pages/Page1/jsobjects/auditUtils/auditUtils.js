export default {
      myVar1: [],
      myVar2: [],

      fields: ['title', 'law_type', 'entity_type', 'trade_domain',
  'issuing_authority',
               'document_number', 'effectiveness', 'efficacy_rank',
  'release_date',
               'effective_date', 'expiry_date', 'tags', 'into_emb_state'],

      buildValues(oldRow, newVals, userEmail) {
          if (!oldRow || !newVals) { return ''; }
          const parts = [];
          for (let i = 0; i < this.fields.length; i++) {
              const f = this.fields[i];
              const oldVal = this.norm(oldRow[f]);
                const newVal = this.norm(newVals[f]);
                if (oldVal !== newVal) {
                    parts.push("('" + oldRow.law_id + "','" + f + "','" +
                        oldVal.replace(/'/g, "''") + "','" +
                        newVal.replace(/'/g, "''") + "','" +
                      userEmail + "',NOW())");
              }
          }
          return parts.join(',');
      },
	    hasChanges(oldRow, newVals) {
            if (!oldRow || !newVals) { return false; }
            const checkFields = ['source_url', 'attachment_url'];
            for (let i = 0; i < checkFields.length; i++) {
                const f = checkFields[i];
                if (this.norm(oldRow[f]) !== this.norm(newVals[f])) { return
  true; }
            }
            return false;
        },
	    buildFulltextValues(oldRow, newVals, userEmail) {
          if (!oldRow || !newVals) { return ''; }
          const ftFields = ['source_url', 'attachment_url'];
          const parts = [];
          for (let i = 0; i < ftFields.length; i++) {
              const f = ftFields[i];
              const oldVal = this.norm(oldRow[f]);
                const newVal = this.norm(newVals[f]);
                if (oldVal !== newVal) {
                    parts.push("('" + oldRow.law_id + "','" + f + "','" +
                        oldVal.replace(/'/g, "''") + "','" +
                        newVal.replace(/'/g, "''") + "','" +
                      userEmail + "',NOW())");
              }
          }
          return parts.join(',');
      },
	     norm(val) {
          if (val === null || val === undefined || val === '' || val ===
  'null' || val === 'NULL') {
              return '';
          }
          return String(val);
      },
	    hasMetaChanges(oldRow, newVals) {
            if (!oldRow || !newVals) { return false; }
            for (let i = 0; i < this.fields.length; i++) {
                const f = this.fields[i];
                const a = this.norm(oldRow[f]);
                const b = this.norm(newVals[f]);
                if (a !== b) { return true; }
            }
            return false;
        },
  };