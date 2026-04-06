const cds = require('@sap/cds')

module.exports = cds.service.impl(async function() {

  // this.after('CREATE', 'Books', async (data, req) => {
  //   try {
  //     // Use the fully qualified name of the ChangeLog table
  //     const ChangeLog = 'sap.changelog.ChangeLog'
      
  //     // Match the entity name as it appears in your DB
  //     const targetEntity = 'my.bookshop.Books' 
  //     const targetKey = String(data.bookid)

  //     // 1. Find the latest log entry using 'changedBy'
  //     const latestLog = await SELECT.one.from(ChangeLog)
  //       .columns('ID')
  //       .where({
  //         entity: targetEntity,
  //         entityKey: targetKey,
  //         changedBy: req.user.id // Updated from 'user' to 'changedBy'
  //       })
  //       .orderBy('createdAt desc')

  //     // 2. Update your custom field
  //     if (latestLog) {
  //       await UPDATE(ChangeLog)
  //         .set({ customContextField: 'Your Custom Data' })
  //         .where({ ID: latestLog.ID })
          
  //       console.log(`Updated log entry ${latestLog.ID}`)
  //     }
  //   } catch (err) {
  //     console.error("Failed to update custom context:", err.message)
  //   }
  // });

  // this.before('READ','IssueType',(req)=>{
  //   console.log("search has been triggered")
  // })
})
