# Operational Runbook

## Health Check Endpoints

This is a client-side only application with no backend services. Health checks are performed through browser-based monitoring.

**Browser Health Check**:
- Application loads without JavaScript errors
- localStorage is accessible and writable
- All components render correctly
- Drag-and-drop functionality works

**Manual Health Check Steps**:
1. Open the application in a browser
2. Verify the sidebar loads correctly
3. Test task creation and persistence
4. Verify drag-and-drop functionality
5. Check responsive layout on mobile devices

## Viewing Logs

**Browser Console Logs**:
- Open browser developer tools (F12)
- Navigate to the Console tab
- Look for application-specific logs
- Check for errors in the Network tab

**Debug Mode**:
- Set `VITE_ENABLE_DEBUG=true` in environment variables
- Refresh the application
- Additional debug information will appear in the console

## Common Failure Modes and Resolution

### localStorage Quota Exceeded

**Symptoms**:
- Tasks fail to save
- Error messages in console about storage quota
- Data loss on page refresh

**Resolution Steps**:
1. Clear browser cache and localStorage
2. Check browser storage settings
3. Implement data export before clearing
4. Consider reducing task data size

### Drag-and-Drop Not Working

**Symptoms**:
- Tasks cannot be moved between columns
- Touch events not responding on mobile
- Visual feedback missing during drag

**Resolution Steps**:
1. Check browser compatibility with @dnd-kit
2. Verify touch events are enabled
3. Clear browser cache
4. Check for JavaScript errors in console

### Dark Theme Not Applying

**Symptoms**:
- Light theme appears instead of dark
- Inconsistent styling across components
- Background colors not matching

**Resolution Steps**:
1. Verify Tailwind CSS configuration
2. Check for CSS conflicts in browser developer tools
3. Clear browser cache
4. Verify dark mode class is applied to HTML element

### Responsive Layout Issues

**Symptoms**:
- Sidebar not collapsing on mobile
- Kanban board not scrolling horizontally
- Touch targets too small

**Resolution Steps**:
1. Check viewport meta tag in HTML
2. Verify responsive CSS classes are applied
3. Test on different device sizes
4. Check for CSS conflicts

## Scaling Procedures

**Client-Side Scaling Considerations**:
- localStorage has a ~5MB limit per origin
- Performance may degrade with >1000 tasks
- Browser memory usage increases with task count

**Scaling Strategies**:
1. Implement data export/import for backup
2. Consider pagination for large task lists
3. Implement virtualization for rendering optimization
4. Add data filtering and search for large datasets

**Performance Monitoring**:
- Monitor browser memory usage
- Track localStorage usage percentage
- Measure render times for large task lists
- Check for UI lag during drag-and-drop

## Database Backup/Restore Procedures

**Backup Procedure**:
1. Navigate to Settings > Export Data
2. Download JSON backup file
3. Store backup in secure location
4. Verify backup file integrity

**Restore Procedure**:
1. Navigate to Settings > Import Data
2. Upload JSON backup file
3. Confirm data overwrite prompt
4. Verify tasks are restored correctly

**Automated Backup**:
- Implement scheduled data export
- Store backups in browser IndexedDB
- Consider cloud storage integration

## Rollback Procedures

**Frontend Rollback**:
1. Identify the problematic deployment
2. Access Vercel dashboard
3. Navigate to the project deployments
4. Select the previous successful deployment
5. Click "Promote to Production"

**Data Rollback**:
1. Use the most recent backup file
2. Navigate to Settings > Import Data
3. Upload the backup file
4. Confirm data restore
5. Verify all tasks are restored correctly

**Emergency Rollback**:
1. Contact deployment team immediately
2. Access Vercel dashboard
3. Promote last known good deployment
4. Verify application functionality
5. Communicate rollback status to stakeholders

---

*This runbook provides operational guidance for the Task Management Dashboard. As a client-side only application, many traditional operational procedures are simplified or not applicable.*