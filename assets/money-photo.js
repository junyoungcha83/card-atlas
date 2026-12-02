// tools/build-money-img.py 가 만든 파일 — 직접 고치지 말 것. 키 = <화폐 id>[-h<지난 도안 번호>]-f|-b
const MONEY_PHOTO = {
"br-c10-f": {
"by": "Awmcphee",
"lic": "CC0",
"licUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
"page": "https://commons.wikimedia.org/wiki/File:Brazil_R$0.10_1998.jpg"
},
"br-c100-f": {
"by": "Awmcphee",
"lic": "CC0",
"licUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
"page": "https://commons.wikimedia.org/wiki/File:Brazil_R$01_2013.jpg"
},
"br-c25-f": {
"by": "Awmcphee",
"lic": "CC0",
"licUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
"page": "https://commons.wikimedia.org/wiki/File:Brazil_R$0.25_2013.jpg"
},
"br-c5-f": {
"by": "Awmcphee",
"lic": "CC0",
"licUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
"page": "https://commons.wikimedia.org/wiki/File:Brazil_R$0.05_2010.jpg"
},
"br-c50-f": {
"by": "Awmcphee",
"lic": "CC0",
"licUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
"page": "https://commons.wikimedia.org/wiki/File:Brazil_R$0.50_2013.jpg"
},
"br-n10-b": {
"by": "Rawlan1998",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_Brazil_real_Second_Reverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:10_Brazil_real_Second_Reverse.jpg"
},
"br-n10-f": {
"by": "Rawlan1998",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:10_Brazil_real_Second_Obverse.jpg"
},
"br-n100-b": {
"by": "Rawlan1998",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_Brazil_real_Second_Reverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:100_Brazil_real_Second_Reverse.jpg"
},
"br-n100-f": {
"by": "Rawlan1998",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_Brazil_real_Second_Obverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:100_Brazil_real_Second_Obverse.jpg"
},
"br-n2-b": {
"by": "Rawlan1998",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:2_Brazil_real_Second_Reverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:2_Brazil_real_Second_Reverse.jpg"
},
"br-n2-f": {
"by": "Rawlan1998",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:2_Brazil_real_Second_Obverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:2_Brazil_real_Second_Obverse.jpg"
},
"br-n20-b": {
"by": "Rawlan1998",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:20_Brazil_real_Second_Reverse.jpg"
},
"br-n20-f": {
"by": "Rawlan1998",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:20_Brazil_real_Second_Obverse.jpg"
},
"br-n200-b": {
"by": "Central Bank of Brazil",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:200_Brazil_real_Second_Reverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:200_Brazil_real_Second_Reverse.jpg"
},
"br-n200-f": {
"by": "Central Bank of Brazil",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:200_Brazil_real_Second_Obverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:200_Brazil_real_Second_Obverse.jpg"
},
"br-n5-b": {
"by": "Rawlan1998",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:5_Brazil_real_Second_Reverse.jpg"
},
"br-n5-f": {
"by": "Rawlan1998",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:5_Brazil_real_Second_Obverse.jpg"
},
"br-n50-b": {
"by": "Rawlan1998",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:50_Brazil_real_Second_Reverse.jpg"
},
"br-n50-f": {
"by": "Rawlan1998",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:50_Brazil_real_Second_Obverse.jpg"
},
"eu-c1-f": {
"by": "Mark Morgan from Trinidad",
"lic": "CC BY 2.0",
"licUrl": "https://creativecommons.org/licenses/by/2.0",
"page": "https://commons.wikimedia.org/wiki/File:Euro_5_cent_(Common_face)_(5131629928).jpg"
},
"eu-c10-f": {
"by": "Mark Morgan from Trinidad",
"lic": "CC BY 2.0",
"licUrl": "https://creativecommons.org/licenses/by/2.0",
"page": "https://commons.wikimedia.org/wiki/File:10_Euro_Common_(New_Design)_(5115768947).jpg"
},
"eu-n10-b": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:EUR_10_reverse_(2014_issue).png",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:EUR_10_reverse_(2014_issue).png"
},
"eu-n10-f": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:EUR_10_obverse_(2014_issue).png",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:EUR_10_obverse_(2014_issue).png"
},
"eu-n100-b": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:The_Europa_series_100_%E2%82%AC_reverse_side.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:The_Europa_series_100_%E2%82%AC_reverse_side.jpg"
},
"eu-n100-f": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:The_Europa_series_100_%E2%82%AC_obverse_side.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:The_Europa_series_100_%E2%82%AC_obverse_side.jpg"
},
"eu-n20-b": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:The_Europa_series_20_%E2%82%AC_reverse_side.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:The_Europa_series_20_%E2%82%AC_reverse_side.jpg"
},
"eu-n20-f": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:The_Europa_series_20_%E2%82%AC_obverse_side.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:The_Europa_series_20_%E2%82%AC_obverse_side.jpg"
},
"eu-n200-b": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:The_Europa_series_200_%E2%82%AC_reverse_side.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:The_Europa_series_200_%E2%82%AC_reverse_side.jpg"
},
"eu-n200-f": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:The_Europa_series_200_%E2%82%AC_obverse_side.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:The_Europa_series_200_%E2%82%AC_obverse_side.jpg"
},
"eu-n5-b": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:EUR_5_reverse_(2013_issue).png",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:EUR_5_reverse_(2013_issue).png"
},
"eu-n5-f": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:EUR_5_obverse_(2013_issue).png",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:EUR_5_obverse_(2013_issue).png"
},
"eu-n50-b": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:The_Europa_series_50_%E2%82%AC_reverse_side.png",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:The_Europa_series_50_%E2%82%AC_reverse_side.png"
},
"eu-n50-f": {
"by": "Robert Kalina, redesign by Reinhold Gerstetter",
"lic": "ECB decisions ECB/2003/4 and ECB/2003/5",
"licUrl": "https://commons.wikimedia.org/wiki/File:The_Europa_series_50_%E2%82%AC_obverse_side.png",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:The_Europa_series_50_%E2%82%AC_obverse_side.png"
},
"il-n100-f": {
"by": "Bank of Israel",
"lic": "Use permitted by the BOI, Currency Department",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_New_Sheqalim2017_Obverse_%26_Reverse.png",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:100_New_Sheqalim2017_Obverse_%26_Reverse.png"
},
"il-n20-f": {
"by": "Bank of Israel",
"lic": "Use permitted by the BOI, Currency Department",
"licUrl": "https://commons.wikimedia.org/wiki/File:20_New_Sheqalim2017_Obverse_%26_Reverse.png",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:20_New_Sheqalim2017_Obverse_%26_Reverse.png"
},
"il-n200-f": {
"by": "Bank of Israel",
"lic": "Use permitted by the BOI, Currency Department",
"licUrl": "https://commons.wikimedia.org/wiki/File:200_New_Sheqalim2015_Obverse_%26_Reverse.png",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:200_New_Sheqalim2015_Obverse_%26_Reverse.png"
},
"il-n50-f": {
"by": "Bank of Israel",
"lic": "Use permitted by the BOI, Currency Department",
"licUrl": "https://commons.wikimedia.org/wiki/File:50_New_Sheqalim2014_Obverse_%26_Reverse.png",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:50_New_Sheqalim2014_Obverse_%26_Reverse.png"
},
"in-c1-b": {
"by": "FlagKBwiki",
"lic": "CC0",
"licUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
"page": "https://commons.wikimedia.org/wiki/File:1_rupee_coin_(reverse).png"
},
"in-c1-f": {
"by": "FlagKBwiki",
"lic": "CC0",
"licUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
"page": "https://commons.wikimedia.org/wiki/File:1_rupee_coin_(observe).png"
},
"in-c20-b": {
"by": "Rasalghul1711",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"page": "https://commons.wikimedia.org/wiki/File:Rupees_20_Grain_Series_coin.png"
},
"in-n10-b": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_10_INR,_MG_series,_2018,_reverse.jpg"
},
"in-n10-f": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_10_INR,_MG_series,_2018,_obverse.jpg"
},
"in-n100-b": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_100_INR,_Mahatma_Gandhi_New_Series,_2018,_reverse.png"
},
"in-n100-f": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_100_INR,_Mahatma_Gandhi_New_Series,_2018,_obverse.png"
},
"in-n20-b": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_20_INR,_MG_series,_2019,_reverse.jpg"
},
"in-n20-f": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_20_INR,_MG_series,_2019,_obverse.jpg"
},
"in-n200-b": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India,_200_INR,_2018,_reverse.jpg"
},
"in-n200-f": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India,_200_INR,_2018,_obverse.jpg"
},
"in-n2000-b": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_2000_INR,_MG_series,_2016,_reverse.jpg"
},
"in-n2000-f": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_2000_INR,_MG_series,_2016,_obverse.jpg"
},
"in-n50-b": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_50_INR,_MG_series,_2018,_reverse.jpg"
},
"in-n50-f": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_50_INR,_MG_series,_2018,_obverse.jpg"
},
"in-n500-b": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_500_INR,_MG_series,_2016,_reverse.jpg"
},
"in-n500-f": {
"by": "Reserve Bank of India",
"lic": "GODL-India",
"licUrl": "https://data.gov.in/sites/default/files/Gazette_Notification_OGDL.pdf",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:India_new_500_INR,_MG_series,_2016,_obverse.jpg"
},
"jp-c1-f": {
"by": "Misogi",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1JPY.JPG",
"page": "https://commons.wikimedia.org/wiki/File:1JPY.JPG"
},
"jp-c10-f": {
"by": "Bank of Japan",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:10JPY.JPG",
"page": "https://commons.wikimedia.org/wiki/File:10JPY.JPG"
},
"jp-c100-f": {
"by": "Misogi",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:100JPY.JPG",
"page": "https://commons.wikimedia.org/wiki/File:100JPY.JPG"
},
"jp-c5-f": {
"by": "작자 미상",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:5JPY.JPG",
"page": "https://commons.wikimedia.org/wiki/File:5JPY.JPG"
},
"jp-c50-f": {
"by": "작자 미상",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:50JPY.JPG",
"page": "https://commons.wikimedia.org/wiki/File:50JPY.JPG"
},
"jp-c500-f": {
"by": "Heavy Frisker",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"page": "https://commons.wikimedia.org/wiki/File:500yen-R3.jpg"
},
"jp-n1000-b": {
"by": "RegoParkRen",
"lic": "CC BY 4.0",
"licUrl": "https://creativecommons.org/licenses/by/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Series_F_1,000_yen_note_reverse.jpg"
},
"jp-n1000-f": {
"by": "RegoParkRen",
"lic": "CC BY 4.0",
"licUrl": "https://creativecommons.org/licenses/by/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Series_F_1,000_yen_note_front.jpg"
},
"jp-n1000-h0-b": {
"by": "Eclipse2009",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Series_E_1K_Yen_bank_of_Japan_note_-_back.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Series_E_1K_Yen_bank_of_Japan_note_-_back.jpg"
},
"jp-n1000-h0-f": {
"by": "Eclipse2009",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Series_E_1K_Yen_bank_of_Japan_note_-_front.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Series_E_1K_Yen_bank_of_Japan_note_-_front.jpg"
},
"jp-n10000-b": {
"by": "RegoParkRen",
"lic": "CC BY 4.0",
"licUrl": "https://creativecommons.org/licenses/by/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Series_F_10000_yen_back.jpg"
},
"jp-n10000-f": {
"by": "RegoParkRen",
"lic": "CC BY 4.0",
"licUrl": "https://creativecommons.org/licenses/by/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Series_F_10000_yen_front.jpg"
},
"jp-n10000-h0-b": {
"by": "Fer1997",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_Yenes_(Reverso).jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:10000_Yenes_(Reverso).jpg"
},
"jp-n10000-h0-f": {
"by": "Fer1997",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_Yenes_(Anverso).jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:10000_Yenes_(Anverso).jpg"
},
"jp-n2000-b": {
"by": "Eclipse2009",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Series_D_2K_Yen_Bank_of_Japan_note_-_back.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Series_D_2K_Yen_Bank_of_Japan_note_-_back.jpg"
},
"jp-n2000-f": {
"by": "Eclipse2009",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Series_D_2K_Yen_Bank_of_Japan_note_-_front.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Series_D_2K_Yen_Bank_of_Japan_note_-_front.jpg"
},
"jp-n5000-b": {
"by": "RegoParkRen",
"lic": "CC BY 4.0",
"licUrl": "https://creativecommons.org/licenses/by/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Series_F_5,000_yen_reverse.jpg"
},
"jp-n5000-f": {
"by": "RegoParkRen",
"lic": "CC BY 4.0",
"licUrl": "https://creativecommons.org/licenses/by/4.0",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Series_F_5000_yen_front.jpg"
},
"jp-n5000-h0-b": {
"by": "Fer1997",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_Yenes_(2004)_(Reverso).jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:5000_Yenes_(2004)_(Reverso).jpg"
},
"jp-n5000-h0-f": {
"by": "Fer1997",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_Yenes_(2004)_(Anverso).jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:5000_Yenes_(2004)_(Anverso).jpg"
},
"kp-1950-100-b": {
"by": "The Bank of Korea한국은행",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_won_1950_reverse.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:100_won_1950_reverse.jpg"
},
"kp-1950-100-f": {
"by": "The Bank of Korea한국은행",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_won_1950_obverse.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:100_won_1950_obverse.jpg"
},
"kp-1950-1000-b": {
"by": "The Bank of Korea한국은행",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_won_1950_reverse.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:1000_won_1950_reverse.jpg"
},
"kp-1950-1000-f": {
"by": "The Bank of Korea한국은행",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_won_1950_obverse.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:1000_won_1950_obverse.jpg"
},
"kp-1952-1000-b": {
"by": "The Bank of Korea한국은행",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_won_1952_reverse.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:1000_won_1952_reverse.jpg"
},
"kp-1952-1000-f": {
"by": "The Bank of Korea한국은행",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_won_1952_obverse.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:1000_won_1952_obverse.jpg"
},
"kp-1952-500-b": {
"by": "The Bank of Korea한국은행",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:500_won_1952_reverse.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:500_won_1952_reverse.jpg"
},
"kp-1952-500-f": {
"by": "The Bank of Korea한국은행",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:500_won_1952_obverse.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:500_won_1952_obverse.jpg"
},
"kp-chosen-b": {
"by": "The Bank of Chosen",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_Yen_-_Bank_of_Chosen_(1938)_02.jpg",
"page": "https://commons.wikimedia.org/wiki/File:100_Yen_-_Bank_of_Chosen_(1938)_02.jpg"
},
"kp-chosen-f": {
"by": "The Bank of Chosen",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_Yen_-_Bank_of_Chosen_(1938)_01.jpg",
"page": "https://commons.wikimedia.org/wiki/File:100_Yen_-_Bank_of_Chosen_(1938)_01.jpg"
},
"kp-daiichi-f": {
"by": "Dai-Ichi Ginko (the First National Bank of Japan)",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1_Yen_-_Dai-Ichi_Ginko_(1904)_Korea_01.jpg",
"page": "https://commons.wikimedia.org/wiki/File:1_Yen_-_Dai-Ichi_Ginko_(1904)_Korea_01.jpg"
},
"kp-dbj-b": {
"by": "Donald Trung Quoc Don (Chữ Hán: 徵國單) - Wikimedia Commons - © CC BY-SA 4.0 International.(Want to use this image?)Origina",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"page": "https://commons.wikimedia.org/wiki/File:Sangpyeong_Tongbo_(%E5%B8%B8%E5%B9%B3%E9%80%9A%E5%AF%B6)_%E2%80%93_Ho_Dae_Dang_Baek_(%E6%88%B7%E5%A4%A7%E7%95%B6%E7%99%BE)_-_Scan_-_Reverse.jpg"
},
"kp-dbj-f": {
"by": "Donald Trung Quoc Don (Chữ Hán: 徵國單) - Wikimedia Commons - © CC BY-SA 4.0 International.(Want to use this image?)Origina",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"page": "https://commons.wikimedia.org/wiki/File:Sangpyeong_Tongbo_(%E5%B8%B8%E5%B9%B3%E9%80%9A%E5%AF%B6)_%E2%80%93_Ho_Dae_Dang_Baek_(%E6%88%B7%E5%A4%A7%E7%95%B6%E7%99%BE)_-_Scan_-_Obverse.jpg"
},
"kp-doj-f": {
"by": "Donald Trung Quoc Don (Chữ Hán: 徵國單) - Wikimedia Commons - © CC BY-SA 4.0 International.(Want to use this image?)Origina",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"page": "https://commons.wikimedia.org/wiki/File:Sangpyeong_Tongbo_(%E5%B8%B8%E5%B9%B3%E9%80%9A%E5%AF%B6)_%E2%80%93_Treasury_Department_(%E6%88%B8)_Dang_O_Jeon_(%E7%95%B6%E4%BA%94%E9%8C%A2)_-_Scan_-_Reverse.jpg"
},
"kp-empire-f": {
"by": "Петров Эдуард",
"lic": "CC0",
"licUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
"page": "https://commons.wikimedia.org/wiki/File:1_Jeon,_1906,_Korean_Empire.jpg"
},
"kp-gw-b": {
"by": "Unknown, possibly the government of Balhae.",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Konwon_Chungbo_(%E4%B9%BE%E5%85%83%E9%87%8D%E5%AF%B6)_-_Dongguk_(%E6%9D%B1%E5%9C%8B)_-_National_Institute_of_Korean_History_(%E5%9C%8B%E5%8F%B2_%E7%B7%A8%E7%BA%82_%E5%A7%94%E5%93%A1%E6%9C%83)_02.jpg",
"page": "https://commons.wikimedia.org/wiki/File:Konwon_Chungbo_(%E4%B9%BE%E5%85%83%E9%87%8D%E5%AF%B6)_-_Dongguk_(%E6%9D%B1%E5%9C%8B)_-_National_Institute_of_Korean_History_(%E5%9C%8B%E5%8F%B2_%E7%B7%A8%E7%BA%82_%E5%A7%94%E5%93%A1%E6%9C%83)_02.jpg"
},
"kp-gw-f": {
"by": "Unknown, possibly the government of Balhae.",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Konwon_Chungbo_(%E4%B9%BE%E5%85%83%E9%87%8D%E5%AF%B6)_-_Dongguk_(%E6%9D%B1%E5%9C%8B)_-_National_Institute_of_Korean_History_(%E5%9C%8B%E5%8F%B2_%E7%B7%A8%E7%BA%82_%E5%A7%94%E5%93%A1%E6%9C%83)_01.jpg",
"page": "https://commons.wikimedia.org/wiki/File:Konwon_Chungbo_(%E4%B9%BE%E5%85%83%E9%87%8D%E5%AF%B6)_-_Dongguk_(%E6%9D%B1%E5%9C%8B)_-_National_Institute_of_Korean_History_(%E5%9C%8B%E5%8F%B2_%E7%B7%A8%E7%BA%82_%E5%A7%94%E5%93%A1%E6%9C%83)_01.jpg"
},
"kp-h10-b": {
"by": "The Bank of Korea한국은행",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_hwan_530317_reverse.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10_hwan_530317_reverse.jpg"
},
"kp-h10-f": {
"by": "The Bank of Korea한국은행",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_hwan_530317_obverse.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10_hwan_530317_obverse.jpg"
},
"kp-hc10-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_hwan_coin_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:10_hwan_coin_reverse.jpeg"
},
"kp-hc10-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_hwan_coin_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:10_hwan_coin_obverse.jpeg"
},
"kp-hc100-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_hwan_coin_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:100_hwan_coin_reverse.jpeg"
},
"kp-hc100-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_hwan_coin_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:100_hwan_coin_obverse.jpeg"
},
"kp-hc50-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:50_hwan_coin_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:50_hwan_coin_reverse.jpeg"
},
"kp-hc50-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:50_hwan_coin_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:50_hwan_coin_obverse.jpeg"
},
"kp-hd-b": {
"by": "Dr. Luke Shepherd Roberts",
"lic": "Attribution",
"licUrl": "https://commons.wikimedia.org/wiki/File:%E6%B5%B7%E6%9D%B1%E9%80%9A%E5%AF%B3_-_Dr._Luke_Roberts_02.jpg",
"page": "https://commons.wikimedia.org/wiki/File:%E6%B5%B7%E6%9D%B1%E9%80%9A%E5%AF%B3_-_Dr._Luke_Roberts_02.jpg"
},
"kp-hd-f": {
"by": "Dr. Luke Shepherd Roberts",
"lic": "Attribution",
"licUrl": "https://commons.wikimedia.org/wiki/File:%E6%B5%B7%E6%9D%B1%E9%80%9A%E5%AF%B3_-_Dr._Luke_Roberts_01.jpg",
"page": "https://commons.wikimedia.org/wiki/File:%E6%B5%B7%E6%9D%B1%E9%80%9A%E5%AF%B3_-_Dr._Luke_Roberts_01.jpg"
},
"kp-jeon-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_jeon_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10_jeon_reverse.jpeg"
},
"kp-jeon-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_jeon_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10_jeon_obverse.jpeg"
},
"kp-jst-f": {
"by": "Dr. Luke Shepherd Roberts",
"lic": "Attribution",
"licUrl": "https://commons.wikimedia.org/wiki/File:%E6%9C%9D%E9%AE%AE%E9%80%9A%E5%AF%B3_-_Dr._Luke_Roberts.jpg",
"page": "https://commons.wikimedia.org/wiki/File:%E6%9C%9D%E9%AE%AE%E9%80%9A%E5%AF%B3_-_Dr._Luke_Roberts.jpg"
},
"kp-sh-f": {
"by": "National Museum of Korea",
"lic": "KOGL Type 1",
"licUrl": "http://www.kogl.or.kr/info/licenseType1.do",
"page": "https://commons.wikimedia.org/wiki/File:%EC%82%BC%ED%95%9C%ED%86%B5%EB%B3%B4_(%E4%B8%89%E9%9F%93%E9%80%9A%E5%AF%B6)_and_%EC%82%BC%ED%95%9C%EC%A4%91%EB%B3%B4_(%E4%B8%89%E9%9F%93%E9%87%8D%E5%AF%B6)_National_Museum_of_Korea.jpg"
},
"kp-sp-b": {
"by": "The General Military Office (捻戎廳).",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1_Mun_-_Sangpyeong_Tongbo_(%E5%B8%B8%E5%B9%B3%E9%80%9A%E5%AF%B3)_-_General_Military_Office_(%E6%8D%BB%E6%88%8E%E5%BB%B3)_Michaelp42_02.jpg",
"page": "https://commons.wikimedia.org/wiki/File:1_Mun_-_Sangpyeong_Tongbo_(%E5%B8%B8%E5%B9%B3%E9%80%9A%E5%AF%B3)_-_General_Military_Office_(%E6%8D%BB%E6%88%8E%E5%BB%B3)_Michaelp42_02.jpg"
},
"kp-sp-f": {
"by": "The General Military Office (捻戎廳).",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1_Mun_-_Sangpyeong_Tongbo_(%E5%B8%B8%E5%B9%B3%E9%80%9A%E5%AF%B3)_-_General_Military_Office_(%E6%8D%BB%E6%88%8E%E5%BB%B3)_Michaelp42_01.jpg",
"page": "https://commons.wikimedia.org/wiki/File:1_Mun_-_Sangpyeong_Tongbo_(%E5%B8%B8%E5%B9%B3%E9%80%9A%E5%AF%B3)_-_General_Military_Office_(%E6%8D%BB%E6%88%8E%E5%BB%B3)_Michaelp42_01.jpg"
},
"kp-w10-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_won_serieII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10_won_serieII_reverse.jpeg"
},
"kp-w10-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_won_serieII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10_won_serieII_obverse.jpeg"
},
"kp-w100a-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_won_serieII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:100_won_serieII_reverse.jpeg"
},
"kp-w100a-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_won_serieII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:100_won_serieII_obverse.jpeg"
},
"kp-w100c-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_won_serieIII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:100_won_serieIII_reverse.jpeg"
},
"kp-w100c-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_won_serieIII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:100_won_serieIII_obverse.jpeg"
},
"kp-w5-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5_won_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5_won_reverse.jpeg"
},
"kp-w5-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5_won_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5_won_obverse.jpeg"
},
"kp-w50-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:50_won_serieII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:50_won_serieII_reverse.jpeg"
},
"kp-w50-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:50_won_serieII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:50_won_serieII_obverse.jpeg"
},
"kp-w500a-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:500_won_serieI_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:500_won_serieI_reverse.jpeg"
},
"kp-w500a-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:500_won_serieI_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:500_won_serieI_obverse.jpeg"
},
"kp-w500b-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:500_won_serieII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:500_won_serieII_reverse.jpeg"
},
"kp-w500b-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:500_won_serieII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:500_won_serieII_obverse.jpeg"
},
"kp-w500c-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:500_won_serieIII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:500_won_serieIII_reverse.jpeg"
},
"kp-w500c-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:500_won_serieIII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:500_won_serieIII_obverse.jpeg"
},
"kr-c1-b": {
"by": "Braginjohn",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"page": "https://commons.wikimedia.org/wiki/File:South_korea-1-won-1984.jpg"
},
"kr-c1-f": {
"by": "Braginjohn",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"page": "https://commons.wikimedia.org/wiki/File:South_korea-1-won-1984_(1).jpg"
},
"kr-c1-h0-b": {
"by": "Braginjohn",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"page": "https://commons.wikimedia.org/wiki/File:South_korea-1-won-1967.jpg"
},
"kr-c1-h0-f": {
"by": "Braginjohn",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"page": "https://commons.wikimedia.org/wiki/File:South_korea-1-won-1967_(1).jpg"
},
"kr-c1-h1-b": {
"by": "Braginjohn",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"page": "https://commons.wikimedia.org/wiki/File:South_korea-1-won-1969.jpg"
},
"kr-c1-h1-f": {
"by": "Braginjohn",
"lic": "CC BY-SA 4.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/4.0",
"page": "https://commons.wikimedia.org/wiki/File:South_korea-1-won-1969_(1).jpg"
},
"kr-c10-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_won_2006_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:10_won_2006_reverse.jpeg"
},
"kr-c10-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_won_2006_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:10_won_2006_obverse.jpeg"
},
"kr-c10-h0-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_won_1966_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:10_won_1966_reverse.jpeg"
},
"kr-c10-h0-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_won_1966_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:10_won_1966_obverse.jpeg"
},
"kr-c10-h1-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_won_1970_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:10_won_1970_reverse.jpeg"
},
"kr-c10-h1-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_won_1970_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:10_won_1970_obverse.jpeg"
},
"kr-c10-h2-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_won_1983_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:10_won_1983_reverse.jpeg"
},
"kr-c10-h2-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_won_1983_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:10_won_1983_obverse.jpeg"
},
"kr-c100-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_won_1983_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:100_won_1983_reverse.jpeg"
},
"kr-c100-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_won_1983_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:100_won_1983_obverse.jpeg"
},
"kr-c100-h0-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_won_1970_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:100_won_1970_reverse.jpeg"
},
"kr-c100-h0-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_won_1970_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:100_won_1970_obverse.jpeg"
},
"kr-c5-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5_won_1983_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:5_won_1983_reverse.jpeg"
},
"kr-c5-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5_won_1983_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:5_won_1983_obverse.jpeg"
},
"kr-c5-h0-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5_won_1966_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:5_won_1966_reverse.jpeg"
},
"kr-c5-h0-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5_won_1966_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:5_won_1966_obverse.jpeg"
},
"kr-c5-h1-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5_won_1970_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:5_won_1970_reverse.jpeg"
},
"kr-c5-h1-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5_won_1970_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:5_won_1970_obverse.jpeg"
},
"kr-c50-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:50_won_1983_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:50_won_1983_reverse.jpeg"
},
"kr-c50-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:50_won_1983_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:50_won_1983_obverse.jpeg"
},
"kr-c50-h0-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:50_won_1972_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:50_won_1972_reverse.jpeg"
},
"kr-c50-h0-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:50_won_1972_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:50_won_1972_obverse.jpeg"
},
"kr-c500-b": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:500_won_1982_reverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:500_won_1982_reverse.jpeg"
},
"kr-c500-f": {
"by": "The Bank of Korea",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:500_won_1982_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:500_won_1982_obverse.jpeg"
},
"kr-n1000-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_won_serieIII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:1000_won_serieIII_reverse.jpeg"
},
"kr-n1000-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_won_serieIII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:1000_won_serieIII_obverse.jpeg"
},
"kr-n1000-h0-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_won_serieI_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:1000_won_serieI_reverse.jpeg"
},
"kr-n1000-h0-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_won_serieI_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:1000_won_serieI_obverse.jpeg"
},
"kr-n1000-h1-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_won_serieII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:1000_won_serieII_reverse.jpeg"
},
"kr-n1000-h1-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_won_serieII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:1000_won_serieII_obverse.jpeg"
},
"kr-n10000-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieVI_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieVI_reverse.jpeg"
},
"kr-n10000-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieVI_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieVI_obverse.jpeg"
},
"kr-n10000-h0-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieI_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieI_reverse.jpeg"
},
"kr-n10000-h0-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieI_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieI_obverse.jpeg"
},
"kr-n10000-h1-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieII_reverse.jpeg"
},
"kr-n10000-h1-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieII_obverse.jpeg"
},
"kr-n10000-h2-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieIII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieIII_reverse.jpeg"
},
"kr-n10000-h2-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieIII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieIII_obverse.jpeg"
},
"kr-n10000-h3-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieIV_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieIV_reverse.jpeg"
},
"kr-n10000-h3-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieIV_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieIV_obverse.jpeg"
},
"kr-n10000-h4-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieV_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieV_reverse.jpeg"
},
"kr-n10000-h4-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:10000_won_serieV_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:10000_won_serieV_obverse.jpeg"
},
"kr-n5000-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_won_serieV_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5000_won_serieV_reverse.jpeg"
},
"kr-n5000-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_won_serieV_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5000_won_serieV_obverse.jpeg"
},
"kr-n5000-h0-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_won_serieI_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5000_won_serieI_reverse.jpeg"
},
"kr-n5000-h0-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_won_serieI_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5000_won_serieI_obverse.jpeg"
},
"kr-n5000-h1-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_won_serieII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5000_won_serieII_reverse.jpeg"
},
"kr-n5000-h1-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_won_serieII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5000_won_serieII_obverse.jpeg"
},
"kr-n5000-h2-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_won_serieIII_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5000_won_serieIII_reverse.jpeg"
},
"kr-n5000-h2-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_won_serieIII_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5000_won_serieIII_obverse.jpeg"
},
"kr-n5000-h3-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_won_serieIV_reverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5000_won_serieIV_reverse.jpeg"
},
"kr-n5000-h3-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_won_serieIV_obverse.jpeg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:5000_won_serieIV_obverse.jpeg"
},
"kr-n50000-b": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:50000_KRW_2009_rev.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:50000_KRW_2009_rev.jpg"
},
"kr-n50000-f": {
"by": "The Bank of Korea한국은행",
"lic": "South Korean currency",
"licUrl": "https://commons.wikimedia.org/wiki/File:50000_KRW_2009_ob.jpg",
"mark": "ko",
"page": "https://commons.wikimedia.org/wiki/File:50000_KRW_2009_ob.jpg"
},
"ru-c1-b": {
"by": "Central Bank of Russia",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1_Russian_Ruble_Reverse_2016.png",
"page": "https://commons.wikimedia.org/wiki/File:1_Russian_Ruble_Reverse_2016.png"
},
"ru-c1-f": {
"by": "Central Bank of Russia",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1_Russian_Ruble_Obverse_2016.png",
"page": "https://commons.wikimedia.org/wiki/File:1_Russian_Ruble_Obverse_2016.png"
},
"ru-c10-b": {
"by": "Central Bank of Russia",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_Russian_Rubles_Reverse_2016.png",
"page": "https://commons.wikimedia.org/wiki/File:10_Russian_Rubles_Reverse_2016.png"
},
"ru-c10-f": {
"by": "Central Bank of Russia",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:10_Russian_Rubles_Obverse_2016.png",
"page": "https://commons.wikimedia.org/wiki/File:10_Russian_Rubles_Obverse_2016.png"
},
"ru-ck-b": {
"by": "Komarov Nickolay",
"lic": "CC BY-SA 3.0",
"licUrl": "https://creativecommons.org/licenses/by-sa/3.0",
"page": "https://commons.wikimedia.org/wiki/File:Russia-Coin-0.10-2006-b.png"
},
"ru-ck-f": {
"by": "Komarov Nickolay",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Russia-Coin-0.10-2006-a.png",
"page": "https://commons.wikimedia.org/wiki/File:Russia-Coin-0.10-2006-a.png"
},
"ru-n10-b": {
"by": "Центральный Банк России",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Banknote_10_rubles_2004_back.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Banknote_10_rubles_2004_back.jpg"
},
"ru-n10-f": {
"by": "Центральный Банк России",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Banknote_10_rubles_2004_front.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Banknote_10_rubles_2004_front.jpg"
},
"ru-n100-b": {
"by": "Центральный банк Российской Федерации",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_rubles_reverse_2022.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:100_rubles_reverse_2022.jpg"
},
"ru-n100-f": {
"by": "Центральный банк Российской Федерации",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:100_rubles_obverse_2022.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:100_rubles_obverse_2022.jpg"
},
"ru-n1000-b": {
"by": "Банк России",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_rubles_reverse_2025.png",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:1000_rubles_reverse_2025.png"
},
"ru-n1000-f": {
"by": "w:ru:Банк России",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1000_rubles_obverse_2023.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:1000_rubles_obverse_2023.jpg"
},
"ru-n200-b": {
"by": "ЦБ РФ",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:200_rubles_2017_reverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:200_rubles_2017_reverse.jpg"
},
"ru-n200-f": {
"by": "ЦБ РФ",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:200_rubles_2017_obverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:200_rubles_2017_obverse.jpg"
},
"ru-n2000-b": {
"by": "ЦБ РФ",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:2000_rubles_2017_reverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:2000_rubles_2017_reverse.jpg"
},
"ru-n2000-f": {
"by": "ЦБ РФ",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:2000_rubles_2017_obverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:2000_rubles_2017_obverse.jpg"
},
"ru-n5-b": {
"by": "Central Bank of Russian Federation",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Banknote_5_rubles_(1997)_back.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Banknote_5_rubles_(1997)_back.jpg"
},
"ru-n5-f": {
"by": "Central Bank of Russian Federation / Scanned and processed by Victor Vizu",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Banknote_5_rubles_(1997)_front.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Banknote_5_rubles_(1997)_front.jpg"
},
"ru-n50-b": {
"by": "ЦБРФ",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Banknote_50_rubles_2004_back.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Banknote_50_rubles_2004_back.jpg"
},
"ru-n50-f": {
"by": "ЦБРФ",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Banknote_50_rubles_2004_front.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Banknote_50_rubles_2004_front.jpg"
},
"ru-n500-b": {
"by": "Центробанк РФ",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Banknote_500_rubles_2010_back.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Banknote_500_rubles_2010_back.jpg"
},
"ru-n500-f": {
"by": "Центробанк РФ",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Banknote_500_rubles_2010_front.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Banknote_500_rubles_2010_front.jpg"
},
"ru-n5000-b": {
"by": "w:ru:Банк России",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_rubles_reverse_2023.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:5000_rubles_reverse_2023.jpg"
},
"ru-n5000-f": {
"by": "w:ru:Банк России",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:5000_rubles_obverse_2023.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:5000_rubles_obverse_2023.jpg"
},
"tr-c1-b": {
"by": "Türkiye Cumhuriyet Merkez Bankası (Central Bank of Republic of Turkey)",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1kr_reverse.png",
"page": "https://commons.wikimedia.org/wiki/File:1kr_reverse.png"
},
"tr-c1-f": {
"by": "Türkiye Cumhuriyet Merkez Bankası (Central Bank of Republic of Turkey)",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:1kr_obverse.png",
"page": "https://commons.wikimedia.org/wiki/File:1kr_obverse.png"
},
"tr-c50-b": {
"by": "Türkiye Cumhuriyet Merkez Bankası (Central Bank of Republic of Turkey)",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:50kr_reverse.png",
"page": "https://commons.wikimedia.org/wiki/File:50kr_reverse.png"
},
"tr-c50-f": {
"by": "Türkiye Cumhuriyet Merkez Bankası (Central Bank of Republic of Turkey)",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:50kr_obverse.png",
"page": "https://commons.wikimedia.org/wiki/File:50kr_obverse.png"
},
"us-c1-f": {
"by": "United States Mint",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:US_One_Cent_Obv.png",
"page": "https://commons.wikimedia.org/wiki/File:US_One_Cent_Obv.png"
},
"us-c10-b": {
"by": "United States Mint",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Dime_Reverse_13.png",
"page": "https://commons.wikimedia.org/wiki/File:Dime_Reverse_13.png"
},
"us-c10-f": {
"by": "United States Mint",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Dime_Obverse_13.png",
"page": "https://commons.wikimedia.org/wiki/File:Dime_Obverse_13.png"
},
"us-c25-f": {
"by": "United States Mint",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:2022_Washington_quarter_obverse.jpeg",
"page": "https://commons.wikimedia.org/wiki/File:2022_Washington_quarter_obverse.jpeg"
},
"us-c5-b": {
"by": "United States Mint",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:US_Nickel_2013_Rev.png",
"page": "https://commons.wikimedia.org/wiki/File:US_Nickel_2013_Rev.png"
},
"us-n1-b": {
"by": "Aisrotkev8000",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_series_2021_$1_Federal_Reserve_Note.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_series_2021_$1_Federal_Reserve_Note.jpg"
},
"us-n1-f": {
"by": "Aisrotkev8000",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Obverse_of_the_series_2021_$1_Federal_Reserve_Note.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Obverse_of_the_series_2021_$1_Federal_Reserve_Note.jpg"
},
"us-n10-b": {
"by": "Aisrotkev8000",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_series_2021_$10_Federal_Reserve_Note.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_series_2021_$10_Federal_Reserve_Note.jpg"
},
"us-n10-f": {
"by": "Aisrotkev8000",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Obverse_of_the_series_2021_$10_Federal_Reserve_Note.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Obverse_of_the_series_2021_$10_Federal_Reserve_Note.jpg"
},
"us-n100-b": {
"by": "Aisrotkev8000",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_$100_Federal_Reserve_Note.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_$100_Federal_Reserve_Note.jpg"
},
"us-n100-f": {
"by": "The original source of the bill is the Bureau of Engraving and Printing. It is unknown who actually scanned the image of",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Series_2025_USD_100.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Series_2025_USD_100.jpg"
},
"us-n2-b": {
"by": "작자 미상",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:US_$2_reverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:US_$2_reverse.jpg"
},
"us-n2-f": {
"by": "작자 미상",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:US_$2_obverse.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:US_$2_obverse.jpg"
},
"us-n20-b": {
"by": "Aisrotkev8000",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_series_2017A_$20_Federal_Reserve_Note.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_series_2017A_$20_Federal_Reserve_Note.jpg"
},
"us-n20-f": {
"by": "Aisrotkev8000",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Obverse_of_the_series_2017A_$20_Federal_Reserve_Note.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Obverse_of_the_series_2017A_$20_Federal_Reserve_Note.jpg"
},
"us-n5-b": {
"by": "Aisrotkev8000",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_series_2021_$5_Federal_Reserve_Note.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_series_2021_$5_Federal_Reserve_Note.jpg"
},
"us-n5-f": {
"by": "Aisrotkev8000",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Obverse_of_the_series_2021_$5_Federal_Reserve_Note.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Obverse_of_the_series_2021_$5_Federal_Reserve_Note.jpg"
},
"us-n50-b": {
"by": "Aisrotkev8000",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_$50_Federal_Reserve_Note.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Reverse_of_the_$50_Federal_Reserve_Note.jpg"
},
"us-n50-f": {
"by": "Aisrotkev8000",
"lic": "Public domain",
"licUrl": "https://commons.wikimedia.org/wiki/File:Obverse_of_the_$50_Federal_Reserve_Note.jpg",
"mark": "en",
"page": "https://commons.wikimedia.org/wiki/File:Obverse_of_the_$50_Federal_Reserve_Note.jpg"
}
};
