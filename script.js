document.addEventListener('DOMContentLoaded', async function() {
    // Các phần tử DOM
    const countButton = document.getElementById('countButton');
    const movementDataElement = document.getElementById('movementData');
    const dateSelector = document.getElementById('dateSelector');
    const calendarBtn = document.getElementById('calendarBtn');
    const selectedDateDisplay = document.getElementById('selectedDateDisplay');
    const startDatePicker = document.getElementById('startDatePicker');
    const endDatePicker = document.getElementById('endDatePicker');
    const viewReportBtn = document.getElementById('viewReportBtn');
    const reportContainer = document.getElementById('reportContainer');
    const reportDate = document.getElementById('reportDate');
    const reportDateRangeStart = document.getElementById('reportDateRange').querySelector('.start-date');
    const reportDateRangeEnd = document.getElementById('reportDateRange').querySelector('.end-date');
    const reportTableBody = document.getElementById('reportTableBody');
    const startDateBtn = document.querySelector('.start-date-btn');
    const endDateBtn = document.querySelector('.end-date-btn');

    // Dữ liệu
    let movementData = {};
    
    // Thử tải dữ liệu từ server trước
    try {
        if (typeof fetchMovementData === 'function') {
            const serverData = await fetchMovementData();
            if (serverData && Object.keys(serverData).length > 0) {
                movementData = serverData;
                console.log('Đã tải dữ liệu từ server');
            } else {
                // Nếu server không có dữ liệu, tải từ localStorage
                movementData = loadMovementData();
                console.log('Server không có dữ liệu, tải từ localStorage');
            }
        } else {
            // Nếu không có kết nối API, tải từ localStorage
            movementData = loadMovementData();
            console.log('Không có kết nối API, tải từ localStorage');
        }
    } catch (error) {
        console.error('Lỗi khi tải dữ liệu từ server:', error);
        // Nếu có lỗi, tải từ localStorage
        movementData = loadMovementData();
        console.log('Lỗi khi tải từ server, sử dụng dữ liệu localStorage');
    }
    
    // Ngày hiện tại và ngày đã chọn
    const today = new Date();
    let selectedDate = new Date();
    
    // Định dạng ngày hiển thị trong input
    dateSelector.value = formatDate(today);
    
    // Thiết lập giá trị mặc định cho date range picker
    // Mặc định từ đầu tháng đến ngày hiện tại
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    startDatePicker.value = formatDate(firstDayOfMonth);
    endDatePicker.value = formatDate(today);
    
    // Thiết lập giới hạn cho các date picker
    const setDateLimits = () => {
        // Lấy ngày hiện tại
        const today = new Date();
        const todayStr = formatDate(today);
        
        // Không cho phép chọn ngày trong tương lai
        dateSelector.max = todayStr;
        startDatePicker.max = todayStr;
        endDatePicker.max = todayStr;
        
        // Không cho phép "đến ngày" nhỏ hơn "từ ngày"
        endDatePicker.min = startDatePicker.value;
        
        // Không cho phép "từ ngày" lớn hơn "đến ngày"
        startDatePicker.max = endDatePicker.value || todayStr;
    };
    
    // Thêm sự kiện khi thay đổi ngày
    startDatePicker.addEventListener('change', () => {
        // Cập nhật giới hạn cho endDatePicker
        endDatePicker.min = startDatePicker.value;
        
        // Nếu endDatePicker nhỏ hơn startDatePicker, cập nhật giá trị
        const startDate = new Date(startDatePicker.value);
        const endDate = new Date(endDatePicker.value);
        if (startDate > endDate) {
            endDatePicker.value = startDatePicker.value;
        }
    });
    
    endDatePicker.addEventListener('change', () => {
        // Cập nhật giới hạn cho startDatePicker
        startDatePicker.max = endDatePicker.value;
        
        // Nếu startDatePicker lớn hơn endDatePicker, cập nhật giá trị
        const startDate = new Date(startDatePicker.value);
        const endDate = new Date(endDatePicker.value);
        if (startDate > endDate) {
            startDatePicker.value = endDatePicker.value;
        }
    });
    
    // Thiết lập giới hạn ban đầu
    setDateLimits();
    
    // Hiển thị ngày đã chọn
    updateSelectedDateDisplay();
    
    // Hiển thị dữ liệu khi trang được tải
    updateUI();
    
    // Sự kiện khi thay đổi ngày trong dateSelector
    dateSelector.addEventListener('change', function() {
        selectedDate = new Date(this.value);
        
        // Kiểm tra xem ngày đã chọn có phải là ngày hôm nay không
        const isToday = isSameDay(selectedDate, today);
        
        // Hiển thị hoặc ẩn nút đếm tùy thuộc vào ngày đã chọn
        countButton.style.display = isToday ? 'inline-block' : 'none';
        
        // Cập nhật hiển thị ngày đã chọn
        updateSelectedDateDisplay();
        
        // Cập nhật UI để hiển thị dữ liệu của ngày đã chọn
        updateUI();
    });
    
    // Hàm mở date picker
    function openDatePicker(inputElement) {
        const tempDateInput = document.createElement('input');
        tempDateInput.type = 'date';
        tempDateInput.style.position = 'absolute';
        tempDateInput.style.left = '-9999px';
        document.body.appendChild(tempDateInput);
        
        // Thiết lập giá trị mặc định
        if (inputElement.value) {
            const dateParts = inputElement.value.split('/');
            if (dateParts.length === 3) {
                const dateStr = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
                tempDateInput.value = dateStr;
            }
        }
        
        // Thiết lập giới hạn ngày
        const today = new Date();
        const todayStr = formatDate(today);
        tempDateInput.max = todayStr; // Không cho chọn ngày trong tương lai
        
        // Mở hộp thoại chọn ngày
        tempDateInput.focus();
        tempDateInput.click();
        
        // Xử lý khi người dùng chọn ngày
        tempDateInput.addEventListener('change', function() {
            const selectedDate = new Date(tempDateInput.value);
            inputElement.value = formatDisplayDate(formatDate(selectedDate));
            
            // Xóa input tạm
            document.body.removeChild(tempDateInput);
        });
        
        // Xử lý khi người dùng hủy
        tempDateInput.addEventListener('blur', function() {
            setTimeout(() => {
                document.body.removeChild(tempDateInput);
            }, 100);
        });
    }
    
    // Hàm kiểm tra xem hai ngày có cùng ngày không
    function isSameDay(date1, date2) {
        return date1.getFullYear() === date2.getFullYear() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getDate() === date2.getDate();
    }
    
    // Hàm cập nhật hiển thị ngày đã chọn
    function updateSelectedDateDisplay() {
        // Lấy tên thứ trong tuần
        const weekdays = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
        const weekday = weekdays[selectedDate.getDay()];
        
        // Định dạng ngày tháng năm
        const day = selectedDate.getDate();
        const month = selectedDate.getMonth() + 1;
        const year = selectedDate.getFullYear();
        
        // Tạo chuỗi hiển thị
        let displayText = `${weekday}, ${day} tháng ${month}, ${year}`;
        
        // Thêm "(Hôm nay)" nếu ngày được chọn là ngày hôm nay
        if (isSameDay(selectedDate, today)) {
            displayText += " (Hôm nay)";
        }
        
        // Đặt màu tím cho phần ngày tháng năm
        selectedDateDisplay.innerHTML = displayText.replace(
            /(\d+\s+tháng\s+\d+,\s+\d+)/,
            '<span style="color: #8e44ad; font-weight: bold;">$1</span>'
        );
    }

    // Sự kiện khi nhấn nút đếm
    countButton.addEventListener('click', async function() {
        const now = new Date();
        const dateKey = formatDate(now);
        const hourKey = now.getHours();
        const timestamp = now.toISOString();

        // Tạo cấu trúc dữ liệu nếu chưa tồn tại
        if (!movementData[dateKey]) {
            movementData[dateKey] = {};
        }
        if (!movementData[dateKey][hourKey]) {
            movementData[dateKey][hourKey] = [];
        }

        // Thêm thời gian ghi nhận
        movementData[dateKey][hourKey].push(timestamp);

        try {
            // Lưu dữ liệu lên server
            if (typeof addMovement === 'function') {
                await addMovement(dateKey, hourKey, timestamp);
            }
            
            // Lưu dữ liệu vào localStorage (dự phòng)
            saveMovementData();
            
            // Hiển thị thông báo thành công
            showSaveNotification("Đã lưu dữ liệu thành công!");
        } catch (error) {
            console.error("Lỗi khi lưu dữ liệu:", error);
            showSaveNotification("Lỗi khi lưu dữ liệu, đã lưu vào bộ nhớ cục bộ!", true);
            
            // Lưu vào localStorage nếu lỗi khi lưu lên server
            saveMovementData();
        }

        // Cập nhật UI
        updateUI();
    });

    // Sự kiện khi nhấn nút xem báo cáo
    viewReportBtn.addEventListener('click', function() {
        generateReport();
    });

    // Hàm cập nhật giao diện người dùng
    function updateUI() {
        // Lấy ngày đã chọn
        const selectedDateKey = formatDate(selectedDate);
        
        // Cập nhật bảng dữ liệu
        updateTable(selectedDateKey);
    }
    
    // Hàm kiểm tra xem ngày đã đạt tiêu chuẩn chưa (≥10 cử động trong 2 giờ liền kề)
    function checkDailyAchievement(dateKey) {
        // Nếu không có dữ liệu cho ngày này
        if (!movementData[dateKey]) {
            return false;
        }
        
        // Duyệt qua các giờ liền kề để kiểm tra
        for (let hour = 0; hour < 23; hour++) {
            const currentHourData = movementData[dateKey][hour] || [];
            const nextHourData = movementData[dateKey][hour + 1] || [];
            
            const totalMovements = currentHourData.length + nextHourData.length;
            
            // Nếu tổng số cử động trong 2 giờ liền kề ≥ 10
            if (totalMovements >= 10) {
                return true;
            }
        }
        
        // Không tìm thấy 2 giờ liền kề nào có tổng số cử động ≥ 10
        return false;
    }
    
    // Hàm cập nhật trạng thái đạt/chưa đạt
    function updateAchievementStatus(isAchieved) {
        // Trả về chuỗi trạng thái
        return isAchieved ? 'Đạt' : 'Chưa đạt';
    }

    // Hàm cập nhật bảng dữ liệu
    function updateTable(selectedDateKey) {
        // Xóa dữ liệu cũ
        movementDataElement.innerHTML = '';

        // Nếu không có dữ liệu cho ngày đã chọn
        if (!movementData[selectedDateKey]) {
            const emptyRow = document.createElement('tr');
            const emptyCell = document.createElement('td');
            emptyCell.colSpan = 4; // Cập nhật số cột
            emptyCell.textContent = 'Không có dữ liệu cho ngày này';
            emptyCell.style.textAlign = 'center';
            emptyCell.style.padding = '20px';
            emptyRow.appendChild(emptyCell);
            movementDataElement.appendChild(emptyRow);
            return;
        }

        // Chỉ hiển thị dữ liệu của ngày đã chọn
        const date = selectedDateKey;
        
        // Tạo ô ngày
        const dateCell = document.createElement('td');
        dateCell.textContent = formatDisplayDate(date);
        dateCell.className = 'date-cell';
        
        // Tạo ô kết quả
        const resultCell = document.createElement('td');
        resultCell.className = 'result-cell';
        
        // Tạo div chứa thông tin kết quả
        const resultSummary = document.createElement('div');
        resultSummary.className = 'result-summary';
        
        // Thêm thông tin tổng số
        const totalCount = document.createElement('p');
        let totalMovements = 0;
        for (let h = 0; h < 24; h++) {
            if (movementData[date][h]) {
                totalMovements += movementData[date][h].length;
            }
        }
        totalCount.innerHTML = `Tổng số: <strong>${totalMovements}</strong> cử động`;
        resultSummary.appendChild(totalCount);
        
        // Thêm thông tin giờ hiện tại nếu là ngày hôm nay
        if (isSameDay(new Date(date), new Date())) {
            const currentHour = new Date().getHours();
            const currentHourCount = movementData[date][currentHour] ? movementData[date][currentHour].length : 0;
            const hourCount = document.createElement('p');
            hourCount.innerHTML = `Giờ hiện tại: <strong>${currentHourCount}</strong> cử động`;
            resultSummary.appendChild(hourCount);
        }
        
        // Thêm trạng thái
        const isAchieved = checkDailyAchievement(date);
        const statusElement = document.createElement('p');
        statusElement.innerHTML = `Trạng thái: <span class="achievement-status ${isAchieved ? 'achieved' : 'not-achieved'}">${isAchieved ? 'Đạt' : 'Chưa đạt'}</span>`;
        resultSummary.appendChild(statusElement);
        
        resultCell.appendChild(resultSummary);
        
        // Đếm số giờ có dữ liệu
        let hoursWithData = 0;
            for (let hour = 0; hour < 24; hour++) {
            if (movementData[date][hour] && movementData[date][hour].length > 0) {
                hoursWithData++;
            }
            }
            
            // Duyệt qua từng giờ trong ngày (0-23)
        let rowIndex = 0;
            for (let hour = 0; hour < 24; hour++) {
                const hourData = movementData[date][hour] || [];
                const count = hourData.length;
                
                // Chỉ hiển thị giờ có dữ liệu
                if (count > 0) {
                    // Tạo ô giờ
                    const hourCell = document.createElement('td');
                    hourCell.textContent = `${hour}:00 - ${hour}:59`;
                    hourCell.className = 'hour-cell';
                    
                    if (count < 4) {
                        hourCell.classList.add('danger');
                    }
                    
                    // Thêm thông tin số lượng cử động vào ô giờ
                    hourCell.innerHTML += `<br>(${count} lần cử động)`;
                    
                    // Tạo ô thời gian cử động
                    const timeCell = document.createElement('td');
                    timeCell.className = 'time-cell';
                    
                    // Thêm thời gian cụ thể của từng cử động
                    hourData.forEach((timestamp, index) => {
                        const time = new Date(timestamp);
                        const minutes = String(time.getMinutes()).padStart(2, '0');
                        const timeElement = document.createElement('div');
                        timeElement.textContent = `${time.getHours()}:${minutes}`;
                        timeCell.appendChild(timeElement);
                    });
                    
                    // Tạo hàng mới
                    const row = document.createElement('tr');
                    if (count < 4) {
                        row.classList.add('danger');
                    }
                    
                    // Thêm các ô vào hàng
                if (rowIndex === 0) {
                    // Chỉ thêm ô ngày và kết quả vào hàng đầu tiên
                    dateCell.rowSpan = hoursWithData;
                    resultCell.rowSpan = hoursWithData;
                        row.appendChild(dateCell);
                    }
                
                    row.appendChild(hourCell);
                    row.appendChild(timeCell);
                    
                if (rowIndex === 0) {
                    // Thêm ô kết quả vào hàng đầu tiên
                    row.appendChild(resultCell);
                }
                
                // Thêm hàng vào bảng
                movementDataElement.appendChild(row);
                rowIndex++;
                }
            }
    }

    // Hàm lưu dữ liệu vào localStorage và tạo nội dung file txt
    function saveMovementData() {
        const dataStr = JSON.stringify(movementData);
        
        // Sử dụng localStorage để lưu trữ dữ liệu
        localStorage.setItem('movementData', dataStr);
        
        // Tạo nội dung dễ đọc cho file txt
        let readableContent = "DỮ LIỆU CỬ ĐỘNG THAI NHI\n";
        readableContent += "=======================\n\n";
        
        const dates = Object.keys(movementData).sort().reverse();
        
        dates.forEach(date => {
            readableContent += `NGÀY: ${formatDisplayDate(date)}\n`;
            readableContent += "-------------------------\n";
            
            for (let hour = 0; hour < 24; hour++) {
                const hourData = movementData[date][hour] || [];
                const count = hourData.length;
                
                if (count > 0) {
                    readableContent += `Giờ: ${hour}:00 - ${hour}:59 (${count} lần cử động)\n`;
                    
                    hourData.forEach((timestamp, index) => {
                        const time = new Date(timestamp);
                        const minutes = String(time.getMinutes()).padStart(2, '0');
                        readableContent += `  - ${time.getHours()}:${minutes}\n`;
                    });
                    
                    readableContent += "\n";
                }
            }
            
            readableContent += "\n";
        });
        
        // Lưu nội dung vào localStorage để sử dụng sau này
        localStorage.setItem('movementDataText', readableContent);
        
        // Hiển thị thông báo nhỏ khi lưu thành công
        showSaveNotification();
    }
    
    // Hàm hiển thị thông báo khi lưu thành công
    function showSaveNotification(message = 'Đã lưu dữ liệu thành công!', isError = false) {
        // Kiểm tra xem đã có thông báo chưa
        let notification = document.getElementById('saveNotification');
        
        // Nếu chưa có, tạo mới
        if (!notification) {
            notification = document.createElement('div');
            notification.id = 'saveNotification';
            notification.style.position = 'fixed';
            notification.style.bottom = '20px';
            notification.style.right = '20px';
            notification.style.padding = '10px 20px';
            notification.style.borderRadius = '5px';
            notification.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.3s';
            notification.style.zIndex = '1000';
            document.body.appendChild(notification);
        }
        
        // Thiết lập màu sắc dựa trên loại thông báo
        notification.style.backgroundColor = isError ? '#e74c3c' : '#4CAF50';
        notification.style.color = 'white';
        
        // Hiển thị thông báo
        notification.textContent = message;
        notification.style.opacity = '1';
        
        // Ẩn thông báo sau 2 giây
        setTimeout(() => {
            notification.style.opacity = '0';
        }, 3000);
    }
    
    // Đã xóa hàm exportToTxt vì chức năng này không còn được sử dụng

    // Hàm tải dữ liệu từ localStorage
    function loadMovementData() {
        const savedData = localStorage.getItem('movementData');
        return savedData ? JSON.parse(savedData) : {};
    }

    // Hàm tạo dữ liệu báo cáo
    function generateReportData() {
        // Lấy ngày bắt đầu và kết thúc từ date picker
        const startDate = new Date(startDatePicker.value);
        const endDate = new Date(endDatePicker.value);
        
        // Kiểm tra nếu ngày không hợp lệ
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            alert('Vui lòng chọn ngày bắt đầu và ngày kết thúc hợp lệ');
            return null;
        }
        
        // Kiểm tra lại các ngày (không cần hiển thị thông báo vì đã giới hạn bằng min/max)
        if (startDate > endDate) {
            return null;
        }
        
        // Tạo bảng dữ liệu
        const tableData = [];
        
        // Tạo danh sách các ngày trong khoảng thời gian đã chọn
        const dateList = [];
        const currentDate = new Date(startDate);
        while (currentDate <= endDate) {
            dateList.push(formatDate(currentDate));
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        // Duyệt qua từng ngày trong khoảng thời gian
        for (const date of dateList) {
        if (movementData[date]) {
                // Kiểm tra xem ngày đã đạt tiêu chuẩn chưa
                const isAchieved = checkDailyAchievement(date);
                const achievementStatus = isAchieved ? "Đạt" : "Chưa đạt";
                
            for (let hour = 0; hour < 24; hour++) {
                const hourData = movementData[date][hour] || [];
                const count = hourData.length;
                
                if (count > 0) {
                    // Tạo chuỗi thời gian cử động
                    let timeDetails = hourData.map(timestamp => {
                        const time = new Date(timestamp);
                        const minutes = String(time.getMinutes()).padStart(2, '0');
                        return `${time.getHours()}:${minutes}`;
                    }).join(', ');
                    
                        tableData.push({
                            timeDetails: timeDetails,
                            hourRange: `${hour}:00 - ${hour}:59`,
                            count: count,
                            date: formatDisplayDate(date),
                            status: achievementStatus,
                            isLowCount: count < 4
                        });
                    }
                }
            }
        }
        
        return {
            startDate,
            endDate,
            tableData
        };
    }
    
    // Hàm hiển thị báo cáo trong giao diện
    function generateReport() {
        const reportData = generateReportData();
        if (!reportData) return;
        
        const { startDate, endDate, tableData } = reportData;
        
        // Cập nhật thông tin báo cáo
        const today = new Date();
        reportDate.querySelector('span').textContent = formatDisplayDate(formatDate(today));
        reportDateRangeStart.textContent = formatDisplayDate(formatDate(startDate));
        reportDateRangeEnd.textContent = formatDisplayDate(formatDate(endDate));
        
        // Xóa dữ liệu cũ
        reportTableBody.innerHTML = '';
        
        // Thêm dữ liệu mới
        if (tableData.length === 0) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');
            cell.colSpan = 4;
            cell.textContent = 'Không có dữ liệu trong khoảng thời gian này';
            cell.style.textAlign = 'center';
            cell.style.padding = '20px';
            row.appendChild(cell);
            reportTableBody.appendChild(row);
        } else {
            // Nhóm dữ liệu theo ngày
            const groupedByDate = {};
            
            // Lấy tất cả dữ liệu trong khoảng thời gian
            const currentDate = new Date(startDate);
            const endDateObj = new Date(endDate);
            
            while (currentDate <= endDateObj) {
                const dateKey = formatDate(currentDate);
                
                // Duyệt qua từng giờ trong ngày
                if (movementData[dateKey]) {
                    for (let hour = 0; hour < 24; hour++) {
                        const hourData = movementData[dateKey][hour] || [];
                        
                        if (hourData.length > 0) {
                            if (!groupedByDate[dateKey]) {
                                groupedByDate[dateKey] = {
                                    date: formatDisplayDate(dateKey),
                                    hours: [],
                                    isAchieved: checkDailyAchievement(dateKey)
                                };
                            }
                            
                            // Tạo chuỗi thời gian chi tiết
                            const timeDetails = hourData.map(timestamp => {
                                const time = new Date(timestamp);
                                const minutes = String(time.getMinutes()).padStart(2, '0');
                                return `${time.getHours()}:${minutes}`;
                            }).join(', ');
                            
                            groupedByDate[dateKey].hours.push({
                                hour: hour,
                                hourRange: `${hour}:00 - ${hour}:59`,
                                count: hourData.length,
                                timeDetails: timeDetails,
                                isLowCount: hourData.length < 4
                            });
                        }
                    }
                }
                
                // Chuyển sang ngày tiếp theo
                currentDate.setDate(currentDate.getDate() + 1);
            }
            
            // Hiển thị dữ liệu đã nhóm
            Object.values(groupedByDate).forEach(dateGroup => {
                let firstRow = true;
                const rowCount = dateGroup.hours.length;
                
                dateGroup.hours.forEach(hourData => {
                    const row = document.createElement('tr');
                    if (hourData.isLowCount) {
                        row.classList.add('danger');
                    }
                    
                    if (firstRow) {
                        // Chỉ thêm ô ngày vào hàng đầu tiên của mỗi ngày
                        const dateCell = document.createElement('td');
                        dateCell.textContent = dateGroup.date;
                        dateCell.className = 'date-cell';
                        dateCell.rowSpan = rowCount;
                        row.appendChild(dateCell);
                    }
                    
                    // Thêm ô giờ
                    const hourCell = document.createElement('td');
                    hourCell.className = 'hour-cell';
                    hourCell.innerHTML = `${hourData.hourRange}<br>(${hourData.count} lần cử động)`;
                    if (hourData.isLowCount) {
                        hourCell.classList.add('danger');
                    }
                    row.appendChild(hourCell);
                    
                    // Thêm ô thời gian cử động
                    const timeCell = document.createElement('td');
                    timeCell.className = 'time-cell';
                    
                    // Tạo các phần tử thời gian riêng biệt
                    hourData.timeDetails.split(', ').forEach(time => {
                        const timeElement = document.createElement('div');
                        timeElement.textContent = time;
                        timeCell.appendChild(timeElement);
                    });
                    row.appendChild(timeCell);
                    
                    if (firstRow) {
                        // Thêm ô kết quả vào hàng đầu tiên
                        const resultCell = document.createElement('td');
                        resultCell.className = 'result-cell';
                        resultCell.rowSpan = rowCount;
                        
                        // Tạo div chứa thông tin kết quả
                        const resultSummary = document.createElement('div');
                        resultSummary.className = 'result-summary';
                        
                        // Thêm thông tin tổng số
                        const totalCount = document.createElement('p');
                        let totalMovements = 0;
                        dateGroup.hours.forEach(h => {
                            totalMovements += h.count;
                        });
                        totalCount.innerHTML = `Tổng số: <strong>${totalMovements}</strong> cử động`;
                        resultSummary.appendChild(totalCount);
                        
                        // Thêm trạng thái
                        const statusElement = document.createElement('p');
                        statusElement.innerHTML = `Trạng thái: <span class="achievement-status ${dateGroup.isAchieved ? 'achieved' : 'not-achieved'}">${dateGroup.isAchieved ? 'Đạt' : 'Chưa đạt'}</span>`;
                        resultSummary.appendChild(statusElement);
                        
                        resultCell.appendChild(resultSummary);
                        row.appendChild(resultCell);
                        
                        firstRow = false;
                    }
                    
                    reportTableBody.appendChild(row);
                });
            });
        }
        
        // Hiển thị báo cáo
        reportContainer.style.display = 'block';
        
        // Cuộn đến báo cáo
        reportContainer.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Hàm xuất dữ liệu ra PDF
    function exportToPDF() {
        const reportData = generateReportData();
        if (!reportData) return;
        
        const { startDate, endDate, tableData } = reportData;
        
        const { jsPDF } = window.jspdf;
        // Tạo PDF với hỗ trợ phông chữ Unicode để hiển thị tiếng Việt đúng
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4',
            putOnlyUsedFonts: true,
            floatPrecision: 16,
            compress: false // Giúp hiển thị tiếng Việt tốt hơn
        });
        
        // Sử dụng phông chữ mặc định của PDF

        // Tiêu đề
        doc.setFontSize(18);
        doc.text('Bao Cao Cu Dong Thai Nhi', 105, 15, { align: 'center' });
        
        // Thông tin chung
        doc.setFontSize(12);
        const today = new Date();
        doc.text(`Ngay xuat bao cao: ${formatDisplayDate(formatDate(today))}`, 14, 25);
        
        // Thời gian báo cáo
        doc.text(`Du lieu ngay: ${formatDisplayDate(formatDate(startDate))} - ${formatDisplayDate(formatDate(endDate))}`, 14, 32);
        
        doc.setFontSize(10);
        doc.text("* Dat khi co >=10 cu dong trong 2 gio lien ke", 14, 39);
        
        // Nhóm dữ liệu theo ngày
        const groupedByDate = {};
        tableData.forEach(item => {
            if (!groupedByDate[item.date]) {
                groupedByDate[item.date] = {
                    date: item.date,
                    hours: [],
                    status: item.status
                };
            }
            
            groupedByDate[item.date].hours.push({
                hourRange: item.hourRange,
                count: item.count,
                timeDetails: item.timeDetails,
                isLowCount: item.isLowCount
            });
        });
        
        // Chuẩn bị dữ liệu cho bảng PDF
        const pdfTableData = [];
        
        Object.values(groupedByDate).forEach(dateGroup => {
            let firstRow = true;
            
            dateGroup.hours.forEach(hourData => {
                const row = [];
                
                if (firstRow) {
                    // Chỉ thêm ngày và trạng thái vào hàng đầu tiên
                    row.push({
                        content: dateGroup.date,
                        rowSpan: dateGroup.hours.length
                    });
                    
                    // Thêm giờ và thời gian
                    row.push(`${hourData.hourRange}\n(${hourData.count} lan cu dong)`);
                    row.push(hourData.timeDetails);
                    
                    // Thêm trạng thái - chỉ hiển thị "Dat" hoặc "Khong dat"
                    row.push({
                        content: dateGroup.status === 'Đạt' ? 'Dat' : 'Khong dat',
                        rowSpan: dateGroup.hours.length
                    });
                    
                    firstRow = false;
                } else {
                    // Các hàng tiếp theo chỉ thêm giờ và thời gian
                    row.push(`${hourData.hourRange}\n(${hourData.count} lan cu dong)`);
                    row.push(hourData.timeDetails);
                }
                
                pdfTableData.push(row);
            });
        });
        
        // Thêm bảng vào PDF
        doc.autoTable({
            head: [['Ngay', 'Gio', 'Thoi gian cu dong', 'Trang thai']],
            body: pdfTableData,
            startY: 45,
            styles: { fontSize: 10 },
            columnStyles: {
                0: { cellWidth: 25 },
                1: { cellWidth: 40 },
                2: { cellWidth: 'auto' },
                3: { cellWidth: 25 }
            },
            didDrawCell: function(data) {
                // Tô màu đỏ cho các ô có số lần cử động < 4
                if (data.column.index === 1 && data.section === 'body') {
                    const cellText = data.cell.text.join('');
                    const match = cellText.match(/\((\d+) lan/);
                    if (match && parseInt(match[1]) < 4) {
                        doc.setFillColor(255, 200, 200);
                        doc.rect(data.cell.x, data.cell.y, data.cell.width, data.cell.height, 'F');
                        doc.setTextColor(200, 0, 0);
                        doc.text(data.cell.text, data.cell.x + data.cell.padding('left'), data.cell.y + data.cell.padding('top'));
                        doc.setTextColor(0, 0, 0);
                    }
                }
                
                // Tô màu cho trạng thái - "Dat" màu xanh, "Khong dat" màu đỏ
                if (data.column.index === 3 && data.section === 'body') {
                    if (data.cell.text[0] === 'Dat') {
                        doc.setTextColor(39, 174, 96); // Màu xanh lá
                    } else {
                        doc.setTextColor(231, 76, 60); // Màu đỏ
                    }
                    // Căn giữa trạng thái
                    const textWidth = doc.getStringUnitWidth(data.cell.text[0]) * data.cell.styles.fontSize / doc.internal.scaleFactor;
                    const centerX = data.cell.x + (data.cell.width - textWidth) / 2;
                    doc.text(data.cell.text, centerX, data.cell.y + data.cell.height / 2 + data.cell.styles.fontSize / 3);
                    doc.setTextColor(0, 0, 0);
                }
            }
        });
        
        // Thêm ghi chú
        const finalY = doc.lastAutoTable.finalY || 45;
        doc.text('Ghi chu: Cac dong mau do the hien so lan cu dong duoi 4 lan/gio.', 14, finalY + 10);
        
        // Lưu file PDF với tên file bao gồm khoảng thời gian
        const startDateStr = formatDate(startDate).replace(/-/g, '');
        const endDateStr = formatDate(endDate).replace(/-/g, '');
        doc.save(`Bao_Cao_Cu_Dong_Thai_Nhi_${startDateStr}_${endDateStr}.pdf`);
    }

    // Hàm định dạng ngày thành chuỗi YYYY-MM-DD
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // Hàm định dạng ngày hiển thị DD/MM/YYYY
    function formatDisplayDate(dateString) {
        const [year, month, day] = dateString.split('-');
        return `${day}/${month}/${year}`;
    }
});
