import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, TouchableOpacity, StatusBar, TextInput, FlatList, Linking } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import util from '../../common/utils'
import Api from '../../api/api'
import Loading from '../../component/loading'
import { CommonActions } from '@react-navigation/native';
import myStorage from '../../common/myStorage'
import Modal from 'react-native-modalbox'
import ImagePicker from '../../component/imagePicker';
export default class bindBank extends Component {
    constructor(props) {
        super()
        this.state = {
            bankList: [],
            isOpenBank: false,
            isOpenSub: false,
            page: 1,
            subPage: 1,
            keyword: "",
            subKeyword: "",
            bankActive: null,
            subBank: null,
            subBankList: [],
            showSubBank: [],
            isOpen: false,
            regionClass: 1,
            province: [],
            city: [],
            provinceActive: null,
            cityActive: null,
            bankAccount: "",
            bankUser: "",
            bankPhone: "",
            isOpenPicker: false,
            fileUrl: "",
            isLoading: false,
        }
    }

    componentDidMount() {
        this.getBank()
        this.getRegion()
    }

    getRegion() {
        let { regionClass, provinceActive } = this.state
        let datakey = []
        if (regionClass == 2) {
            datakey['parent_id'] = provinceActive.id
        }
        Api.getRegion(datakey).then(res => {
            let data = res.data
            if (regionClass == 1) {
                this.setState({
                    province: data
                })
            } else {
                this.setState({
                    city: data
                })
            }
        })
    }

    getBank() {
        let { page, keyword, bankList } = this.state
        let obj = {
            page,
            name: keyword
        }
        Api.getBankList(obj).then(res => {
            let { records } = res.data.data
            let isOver = records.length < 20
            bankList = bankList.concat(records)
            this.setState({
                bankList,
                isOver
            })
        })
    }

    bankModal() {
        let { isOpenBank, bankList } = this.state
        return (
            <Modal
                isOpen={isOpenBank}
                backdropPressToClose={true}
                swipeToClose={false}
                style={styles.region_modal}
                position={'bottom'}
                onClosed={() => this.setState({ isOpenBank: false })}
            >
                <View style={[styles.region_modal_header, { alignItems: 'center' }]}>
                    <View style={{ height: 44, alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                        <Text style={{ fontSize: 14, color: "#333" }}>请选择银行</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => this.setState({ isOpenBank: false })}
                    >
                        <Icon name={'close-outline'} size={20} color={'#999999'} />
                    </TouchableOpacity>
                </View>
                <View style={{ padding: 10 }}>
                    <View style={styles.search_view}>
                        <TextInput
                            style={styles.search_input}
                            underlineColorAndroid={'transparent'}
                            placeholder="搜索..."
                            onChangeText={(txt) => this.onSearchBank(txt)}
                        />
                        <TouchableOpacity onPress={() => this.onSearchBank(this.state.keyword)}>
                            <Image source={require('../../static/search.png')}
                                style={{ width: 20, height: 20 }}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
                <FlatList
                    style={{ flex: 1, }}
                    data={bankList}
                    renderItem={this.renderBank}
                    keyExtractor={(item, index) => index + ''}
                    showsVerticalScrollIndicator={false}
                    onEndReached={this.onEndReached.bind(this)}
                />
            </Modal>
        )
    }


    subBankModal() {
        let { isOpenSub, subBankList } = this.state
        return (
            <Modal
                isOpen={isOpenSub}
                backdropPressToClose={true}
                swipeToClose={false}
                style={styles.region_modal}
                position={'bottom'}
                onClosed={() => this.setState({ isOpenSub: false })}
            >
                <View style={[styles.region_modal_header, { alignItems: 'center' }]}>
                    <View style={{ height: 44, alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                        <Text style={{ fontSize: 14, color: "#333" }}>请选择支行</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => this.setState({ isOpenSub: false })}
                    >
                        <Icon name={'close-outline'} size={20} color={'#999999'} />
                    </TouchableOpacity>
                </View>
                <View style={{ padding: 10 }}>
                    <View style={styles.search_view}>
                        <TextInput
                            style={styles.search_input}
                            underlineColorAndroid={'transparent'}
                            placeholder="搜索..."
                            onChangeText={(txt) => this.searchSubBank(txt)}
                        />
                        <TouchableOpacity onPress={() => this.searchSubBank(this.state.subKeyword)}>
                            <Image source={require('../../static/search.png')}
                                style={{ width: 20, height: 20 }}
                            />
                        </TouchableOpacity>
                    </View>

                </View>
                <FlatList
                    style={{ flex: 1, }}
                    data={subBankList}
                    renderItem={this.renderSubBank}
                    keyExtractor={(item, index) => index + ''}
                    showsVerticalScrollIndicator={false}
                    onEndReached={this.onEndSubReached.bind(this)}
                />
            </Modal>
        )
    }

    async searchSubBank(txt) {
        await this.setState({
            subBankList: [],
            subPage: 1,
            subKeyword: txt
        })
        this.getSubBank()

    }

    renderBank = ({ item, index }) => {
        let { bankActive } = this.state
        return (
            <TouchableOpacity
                onPress={() => this.setState({ bankActive: item, isOpenBank: false })}
                key={index} style={styles.region_item}>
                <Text style={[{ fontSize: 14 }, bankActive && item.id == bankActive.id ? { color: "#55B4B4" } : { color: "#343F52" }]}>{item.bankName}</Text>
                {
                    bankActive && item.id == bankActive.id ?
                        <Icon name={'checkmark-outline'} size={20} color={'#55B4B4'} /> : null
                }
            </TouchableOpacity>
        )
    }

    renderSubBank = ({ item, index }) => {
        let { subBank } = this.state
        return (
            <TouchableOpacity
                onPress={() => this.setState({ subBank: item, isOpenSub: false })}
                key={index} style={styles.region_item}>
                <Text style={[{ fontSize: 14 }, subBank && item.code == subBank.code ? { color: "#55B4B4" } : { color: "#343F52" }]}>{item.bankName}</Text>
                {
                    subBank && item.code == subBank.code ?
                        <Icon name={'checkmark-outline'} size={20} color={'#55B4B4'} /> : null
                }
            </TouchableOpacity>
        )
    }

    async onEndReached() {
        let { page, isOver } = this.state
        if (!isOver) {
            await this.setState({
                page: page + 1
            })
            this.getBank()
        }
    }

    async onEndSubReached() {
        let { subPage, subBankList } = this
        let isOver = subBankList % 20 == 0
        if (!isOver) {
            await this.setState({
                subPage: subPage + 1
            })
            this.getSubBank()
        }
    }

    async onSearchBank(txt) {
        await this.setState({
            bankList: [],
            page: 1,
            isOver: false,
            keyword:txt
        })
        this.getBank()
    }

    async onPickAddress(item, regionClass) {
        if (regionClass == 1) {
            await this.setState({
                provinceActive: item,
                city: [],
                cityActive: '',
                regionClass: 2,
            })
            this.getRegion()
        } else {
            this.setState({
                cityActive: item,
                isOpen: false
            })
        }
    }

    regionModal() {
        let { isOpen, province, city, regionClass, provinceActive, cityActive } = this.state
        if (!isOpen) {
            return false
        }
        let list
        let active
        if (regionClass == 1) {
            list = province
            active = provinceActive
        } else {
            list = city
            active = cityActive
        }
        return (
            <Modal
                isOpen={isOpen}
                backdropPressToClose={true}
                swipeToClose={false}
                style={styles.region_modal}
                position={'bottom'}
                onClosed={() => this.setState({ isOpen: false })}
            >
                <View style={styles.region_modal_header}>
                    <View style={{ flex: 1 }}>
                        <TouchableOpacity
                            onPress={() => this.setState({ regionClass: 1 })}
                            style={{ paddingVertical: 7 }}>
                            <Text style={regionClass == 1 ? { fontSize: 14, color: "#55B4B4" } : { fontSize: 14, color: "#333" }}>{provinceActive ? provinceActive.areaname : '请选择省'}</Text>
                        </TouchableOpacity>
                        {
                            provinceActive ?
                                <TouchableOpacity
                                    onPress={() => this.setState({ regionClass: 2 })}
                                    style={{ paddingVertical: 7 }}>
                                    <Text style={regionClass == 2 ? { fontSize: 14, color: "#55B4B4" } : { fontSize: 14, color: "#333" }}>{cityActive ? cityActive.areaname : '请选择市'}</Text>
                                </TouchableOpacity> : null
                        }
                    </View>
                    <TouchableOpacity
                        onPress={() => this.setState({ isOpen: false })}
                    >
                        <Icon name={'close-outline'} size={20} color={'#999999'} />
                    </TouchableOpacity>
                </View>
                <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                    {
                        list.map((item, index) => {
                            return (
                                <TouchableOpacity
                                    onPress={() => this.onPickAddress(item, regionClass)}
                                    key={index} style={styles.region_item}>
                                    <Text style={[{ fontSize: 14 }, active && item.id == active.id ? { color: "#55B4B4" } : { color: "#343F52" }]}>{item.areaname}</Text>
                                    {
                                        active && item.id == active.id ?
                                            <Icon name={'checkmark-outline'} size={20} color={'#55B4B4'} /> : null
                                    }
                                </TouchableOpacity>
                            )
                        })
                    }
                </ScrollView>
            </Modal>
        )
    }

    selectFile() {
        this.setState({ isOpenPicker: true })
    }


    setLoading(bool) {
        this.setState({
            isLoading: bool
        })
    }

    onPickImage(e) {

        let size = e.fileSize
        let m = size / 1024 / 1024


        if (m > 2) {
            util.onToast('图片不能超过2M')
            return false;
        }

        let { uri, fileName } = e
        let default_image = {
            uri: uri,
            type: "multipart/form-data",
            name: fileName
        }
        let datakey = []
        datakey['image_file_storageImage'] = default_image
        this.setLoading(true)
        Api.uploadImage(datakey).then(res => {
            this.setLoading(false)
            if (res.status == 0) {
                let url = res.data.imageUrl
                this.setState({
                    fileUrl: url
                })
            }
        })
    }

    async onSelectSubBank() {
        let { bankActive } = this.state
        if (!bankActive) {
            util.onToast('请先选择开户银行')
            return false;
        }
        await this.setState({
            subPage: 1,
            subBankList: [],
            isOpenSub: true,
        })
        this.getSubBank()

    }

    getSubBank() {
        let { bankActive, subKeyword, subBankList } = this.state
        let obj = {
            code: bankActive.id,
            page: 1,
            limit: 20,
            name: subKeyword
        }
        Api.getSubBank(obj).then(res => {
            let { records } = res.data.data
            subBankList = subBankList.concat(records)
            this.setState({
                subBankList
            })
        })
    }

    getDownload() {
        let url = 'https://sadadmin.gaoxingkeji.cn/index/index/downBankDocx'
        Linking.openURL(url)
    }

    onSubmit() {
        if(this.state.isLoading){
            return false;
        }
        let { bankAccount, bankUser, bankPhone, bankActive, subBank, provinceActive, cityActive, fileUrl } = this.state
        if (!bankAccount) {
            util.onToast('请输入您的银行卡账号'); return false
        }
        if (!bankUser) {
            util.onToast('请输入银行卡持有人姓名'); return false
        }
        if (!bankPhone) {
            util.onToast('请输入银行卡预留电话'); return false
        }
        if (!bankActive) {
            util.onToast('请选择开户银行'); return false
        }
        if (!subBank) {
            util.onToast('请选择所属支行'); return false
        }
        if (!provinceActive || !cityActive) {
            util.onToast('请选择银行所属地'); return false
        }
        if (!fileUrl) {
            util.onToast('请上传授权文件截图'); return false
        }
        let params = {
            bank_code: bankActive.id,
            bank_account: bankAccount,
            bank_user: bankUser,
            bank_name: bankActive.bankName,
            branch_bank_name: subBank.bankName,
            phone: bankPhone,
            province_region_id: provinceActive.id,
            city_region_id: cityActive.id,
            province_region_areaname: provinceActive.areaname,
            city_region_areaname: cityActive.areaname,
            psFile: fileUrl
        }
        this.setLoading(true)
        Api.bindBank(params).then(res => {
            this.setLoading(false)
            LOG('====', res)
            util.onToast(res.msg)
            if (res.status == 0) {
                this.props.navigation.replace('getBankCode')
            }
        })
    }

    render() {
        let { bankActive, provinceActive, cityActive, fileUrl, subBank } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f2f2f2" }}>
                <StatusBar barStyle={'dark-content'} translucent={true} backgroundColor={"transparent"} />
                <Header navigation={this.props.navigation} initObj={{ title: '金康出行' }} />
                <ScrollView style={{ flex: 1 }}>
                    <View style={styles.title_bar}>
                        <Text style={{ fontSize: 14, color: "#333" }}>请填写以下资料</Text>
                    </View>
                    <View style={styles.form_row}>
                        <View style={styles.row_label}>
                            <Text style={{ color: "#f00", marginRight: 5 }}>*</Text>
                            <Text style={{ fontSize: 12, }}>银行卡账号</Text>
                        </View>
                        <View style={[styles.row_value]}>
                            <TextInput
                                placeholder='请输入您的银行卡账号'
                                underlineColorAndroid={'transparent'}
                                style={{ flex: 1, fontSize: 12, color: "#000" }}
                                onChangeText={(txt) => this.setState({ bankAccount: txt })}
                            />
                        </View>
                    </View>
                    <View style={styles.form_row}>
                        <View style={styles.row_label}>
                            <Text style={{ color: "#f00", marginRight: 5 }}>*</Text>
                            <Text style={{ fontSize: 12, }}>银行卡持有人</Text>
                        </View>
                        <View style={[styles.row_value]}>
                            <TextInput
                                placeholder='请输入银行卡持有人'
                                underlineColorAndroid={'transparent'}
                                style={{ flex: 1, fontSize: 12, color: "#000" }}
                                onChangeText={(txt) => this.setState({ bankUser: txt })}
                            />
                        </View>
                    </View>
                    <View style={styles.form_row}>
                        <View style={styles.row_label}>
                            <Text style={{ color: "#f00", marginRight: 5 }}>*</Text>
                            <Text style={{ fontSize: 12, }}>联系电话</Text>
                        </View>
                        <View style={[styles.row_value]}>
                            <TextInput
                                placeholder='请输入联系电话'
                                underlineColorAndroid={'transparent'}
                                style={{ flex: 1, fontSize: 12, color: "#000" }}
                                onChangeText={(txt) => this.setState({ bankPhone: txt })}
                            />
                        </View>
                    </View>
                    <View style={styles.form_row}>
                        <View style={styles.row_label}>
                            <Text style={{ color: "#f00", marginRight: 5 }}>*</Text>
                            <Text style={{ fontSize: 12, }}>开户银行</Text>
                        </View>
                        <TouchableOpacity onPress={() => this.setState({ isOpenBank: true })} style={[styles.row_value]}>
                            <View style={{ flex: 1 }}>
                                {
                                    bankActive ?
                                        <Text style={{ fontSize: 12, color: "#000" }}>{bankActive.bankName}</Text> :
                                        <Text style={{ fontSize: 12, color: "#9a9a9a" }}>请选择</Text>
                                }
                            </View>
                            <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.form_row}>
                        <View style={styles.row_label}>
                            <Text style={{ color: "#f00", marginRight: 5 }}>*</Text>
                            <Text style={{ fontSize: 12, }}>所属支行</Text>
                        </View>
                        <TouchableOpacity onPress={() => this.onSelectSubBank()} style={[styles.row_value]}>
                            <View style={{ flex: 1 }}>
                                {
                                    subBank ?
                                        <Text style={{ fontSize: 12, color: "#000" }}>{subBank.bankName}</Text> :
                                        <Text style={{ fontSize: 12, color: "#9a9a9a" }}>请选择</Text>
                                }
                            </View>
                            <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.form_row}>
                        <View style={styles.row_label}>
                            <Text style={{ color: "#f00", marginRight: 5 }}>*</Text>
                            <Text style={{ fontSize: 12, }}>银行所属地</Text>
                        </View>
                        <TouchableOpacity onPress={() => this.setState({ isOpen: true })} style={[styles.row_value]}>
                            <View style={{ flex: 1 }}>
                                {
                                    provinceActive || cityActive ?
                                        <Text style={{ fontSize: 12, color: "#000" }}>{provinceActive?.areaname}{cityActive?.areaname}</Text> :
                                        <Text style={{ fontSize: 12, color: "#9a9a9a" }}>请选择</Text>
                                }
                            </View>
                            <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.title_bar}>
                        <View style={{ flexDirection: "row", alignItems: 'center' }}>
                            <Text style={{ color: "#f00", marginRight: 5 }}>*</Text>
                            <Text style={{ fontSize: 14, color: "#333" }}>请下载以下模板填入信息，后上传</Text>
                        </View>
                    </View>
                    <View style={{ backgroundColor: "#fff", padding: 15, paddingBottom: 50 }}>
                        <TouchableOpacity onPress={() => this.getDownload()} >
                            <Text style={{ color: "#009ad9" }}>下载模板</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => this.selectFile()} style={styles.upload_btn}>
                            <Image
                                source={require('../../static/u_icon.png')}
                                style={{ width: 15, height: 15, marginRight: 5 }}
                            />
                            <Text style={{ fontSize: 12, color: "#9a9a9a" }}>上传文件</Text>
                        </TouchableOpacity>
                        {fileUrl ?
                            <View style={{ marginBottom: 10, width: 80 }}>
                                <Image
                                    source={{ uri: fileUrl }}
                                    style={{ width: 80, height: 80 }}
                                    resizeMode={'contain'}
                                />
                                <TouchableOpacity onPress={() => this.setState({ fileUrl: null })} style={{ position: 'absolute', top: 0, right: -5 }}>
                                    <Icon name={'close-circle-outline'} size={20} color={'#f00'} />
                                </TouchableOpacity>
                            </View> : null
                        }
                        <Text style={{ fontSize: 12, color: "#9a9a9a" }}>支持扩展名：jpeg、jpg、bmp、png，大小不超过2MB</Text>
                    </View>
                    <View style={{ padding: 50 }}>
                        <TouchableOpacity style={styles.submit_btn} onPress={() => this.onSubmit()}>
                            <Text style={{ color: "#fff" }}>确认提交</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
                {this.bankModal()}
                {this.subBankModal()}
                {this.regionModal()}
                <ImagePicker
                    isOpen={this.state.isOpenPicker}
                    onCancel={() => this.setState({ isOpenPicker: false })}
                    onPickImage={(e) => this.onPickImage(e)}
                />
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    title_bar: {
        paddingHorizontal: 10,
        paddingTop: 15,
        paddingBottom: 10,
    },
    form_row: {
        height: 44,
        paddingHorizontal: 15,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: "#fff",
        marginBottom: 1
    },
    row_label: {
        width: 100,
        flexDirection: 'row',
        alignItems: 'center'
    },
    row_value: {
        flex: 1,
        flexDirection: 'row'
    },
    region_modal: {
        height: 400,
        borderTopLeftRadius: 15,
        borderTopRightRadius: 15,
        backgroundColor: "#fff"
    },
    region_modal_header: {
        paddingLeft: 15,
        paddingRight: 24,
        paddingVertical: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: "#f7f7f7"
    },
    region_item: {
        height: 44,
        paddingHorizontal: 15,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    search_view: {
        height: 36,
        borderRadius: 18,
        backgroundColor: "#f7f7f7",
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 15,
    },
    search_input: {
        flex: 1,
    },
    upload_btn: {
        marginVertical: 10,
        width: 140,
        height: 40,
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: "#eaeaea",
        flexDirection: "row"
    },
    submit_btn: {
        height: 50,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#009ad9",
    }
})
