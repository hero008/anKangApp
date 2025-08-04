import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput,
    DeviceEventEmitter
} from 'react-native'
import Header from '../../component/header'
import util from '../../common/utils'
import Icon from 'react-native-vector-icons/Ionicons'
import Modal from 'react-native-modalbox'
import Api from '../../api/api'
import Loading from '../../component/loading'
import ImagePicker from '../../component/imagePicker'
import RegionModal from '../../component/regionModal';
import { Actionsheet } from 'beeshell'

// 完善资料界面
export default class userInfo extends Component {
    constructor(props) {
        super(props)
        this.state = {
            isOpen: false,
            isLoading: false,
            userData: null,
            isOpenRegion: false
        }
    }

    componentDidMount() {
        this.getUser()
    }

    getUser() {
        this.setState({ isLoading: true })
        Api.userCenter().then(res => {
            this.setState({ isLoading: false })
            console.log('===', res.data.age)

            this.setState({
                userData: res.data
            })
        })
    }

    setLoading(val) {
        this.setState({ isLoading: val })
    }


    onPickImage(e) {
        this.setLoading(true)
        let { uri, fileName } = e
        let default_image = {
            uri: uri,
            type: "multipart/form-data",
            name: fileName
        }
        let datakey = []
        datakey['image_file_storageImage'] = default_image
        Api.uploadImage(datakey).then(res => {
            this.setLoading(false)
            if (res.status == 0) {
                let userData = this.state.userData
                let url = res.data.imageUrl
                userData.avatar = url
                this.setState({
                    userData
                })
            }

        })
    }

    setText(txt, type) {
        let userData = this.state.userData
        if (type == 'real_name') {
            userData.real_name = txt
        }
        if (type == 'age') {
            userData.age = txt
        }
        if (type == 'driving_age') {
            userData.driving_age = txt
        }
        this.setState({
            userData
        })
    }

    onSetRegion(p, c, a) {
        let userData = this.state.userData
        userData.province_region_id = p.id
        userData.city_region_id = c.id
        userData.county_region_id = a.id
        userData.areaname_str = c.areaname + '-' + a.areaname
        this.setState({
            userData
        })
    }

    showSex() {
        this._actionsheet.open()
    }

    onSubmit() {
        let { userData } = this.state
        let obj = {}
        if (userData.real_name) {
            obj.real_name = userData.real_name
        }
        if (userData.age) {
            obj.age = userData.age
        }
        if (userData.driving_age) {
            obj.driving_age = userData.driving_age
        }
        obj.grade = userData.grade
        obj.province_region_id = userData.province_region_id
        obj.city_region_id = userData.city_region_id
        obj.county_region_id = userData.county_region_id
        if (userData.avatar) {
            obj.avatar_image = userData.avatar
        }
        this.setLoading(true)
        Api.editInfo(obj).then(res => {
            this.setLoading(false)
            util.onToast(res.msg)
            if (res.status == 0) {
                DeviceEventEmitter.emit('editUser')
            }
        })
    }

    render() {
        let { userData } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: "完善资料" }} />
                {
                    userData ?
                        <ScrollView style={{ flex: 1 }}>
                            <TouchableOpacity onPress={() => this.setState({ isOpen: true })} style={styles.avatar_view}>
                                <Image
                                    source={userData.avatar ? { uri: userData.avatar } : (userData.grade == 1 ? require('../../static/male.png') : require('../../static/female.png'))}
                                    style={{ width: 60, height: 60, borderRadius: 30 }}
                                />
                                <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                            </TouchableOpacity>
                            <View style={{ padding: 15 }}>
                                <Text style={{ fontSize: 15, color: '#333333', fontWeight: "bold" }}>基础信息</Text>
                            </View>
                            <View style={styles.input_rows}>
                                <Text style={{ fontSize: 14, color: '#333333' }}>真实姓名</Text>
                                <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', alignItems: 'center' }}>
                                    <TextInput
                                        placeholder={'请设置您的真实姓名'}
                                        placeholderTextColor={'#999999'}
                                        underlineColorAndroid={'transparent'}
                                        style={styles.input_txt}
                                        defaultValue={userData.real_name}
                                        onChangeText={(txt) => this.setText(txt, 'real_name')}
                                    />
                                    <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                </View>
                            </View>
                            <View style={styles.input_rows}>
                                <Text style={{ fontSize: 14, color: '#333333' }}>性别</Text>
                                <TouchableOpacity onPress={() => this.showSex()} style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', alignItems: 'center' }}>
                                    <TextInput
                                        placeholder={'请设置您的性别'}
                                        placeholderTextColor={'#999999'}
                                        underlineColorAndroid={'transparent'}
                                        style={styles.input_txt}
                                        editable={false}
                                        defaultValue={userData.grade == 1 ? '男' : '女'}
                                    />
                                    <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.input_rows}>
                                <Text style={{ fontSize: 14, color: '#333333' }}>年龄</Text>
                                <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', alignItems: 'center' }}>
                                    <TextInput
                                        placeholder={'请设置您的年龄'}
                                        placeholderTextColor={'#999999'}
                                        underlineColorAndroid={'transparent'}
                                        style={styles.input_txt}
                                        defaultValue={userData.age + ""}
                                        onChangeText={(txt) => this.setText(txt, 'age')}
                                    />
                                    <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                </View>
                            </View>
                            <View style={styles.input_rows}>
                                <Text style={{ fontSize: 14, color: '#333333' }}>驾龄</Text>
                                <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', alignItems: 'center' }}>
                                    <TextInput
                                        placeholder={'请设置您的驾龄'}
                                        placeholderTextColor={'#999999'}
                                        underlineColorAndroid={'transparent'}
                                        style={styles.input_txt}
                                        defaultValue={userData.driving_age + ""}
                                        onChangeText={(txt) => this.setText(txt, 'driving_age')}
                                    />
                                    <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                </View>
                            </View>
                            <TouchableOpacity onPress={() => this.setState({ isOpenRegion: true })} style={styles.input_rows}>
                                <Text style={{ fontSize: 14, color: '#333333' }}>地区</Text>
                                <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', alignItems: 'center' }}>
                                    <TextInput
                                        placeholder={'请设置您的地区'}
                                        placeholderTextColor={'#999999'}
                                        underlineColorAndroid={'transparent'}
                                        style={styles.input_txt}
                                        defaultValue={userData.areaname_str}
                                        editable={false}
                                    />
                                    <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                </View>
                            </TouchableOpacity>
                            <View style={styles.input_rows}>
                                <Text style={{ fontSize: 14, color: '#333333' }}>手机</Text>
                                <View style={{ flex: 1, paddingLeft: 10, flexDirection: 'row', alignItems: 'center' }}>
                                    <TextInput
                                        placeholder={'请设置您的手机号码'}
                                        placeholderTextColor={'#999999'}
                                        underlineColorAndroid={'transparent'}
                                        style={styles.input_txt}
                                        defaultValue={userData.phone}
                                        editable={false}
                                    />
                                    <Icon name={'chevron-forward-outline'} size={15} color={'#C8C8C8'} />
                                </View>
                            </View>
                        </ScrollView> : <View style={{ flex: 1 }} />
                }
                <View style={{ paddingHorizontal: 15, paddingVertical: 12, backgroundColor: "#fff" }}>
                    <TouchableOpacity onPress={() => this.onSubmit()} style={styles.submit_btn}>
                        <Text style={{ fontSize: 15, color: "#000000" }}>确认修改</Text>
                    </TouchableOpacity>
                </View>
                <ImagePicker
                    isOpen={this.state.isOpen}
                    onCancel={() => this.setState({ isOpen: false })}
                    onPickImage={(e) => this.onPickImage(e)}
                />
                <RegionModal
                    isOpen={this.state.isOpenRegion}
                    onClosed={() => this.setState({ isOpenRegion: false })}
                    onConfirm={(p, c, a) => this.onSetRegion(p, c, a)}
                />
                <Actionsheet
                    ref={(c) => { this._actionsheet = c; }}
                    header='请选择性别'
                    data={[
                        {
                            label: '男性',
                            value: 1
                        },
                        {
                            label: '女性',
                            value: 0
                        }
                    ]}
                    cancelable={true}
                    useSafeAreaView={false}
                    onPressConfirm={(item) => {
                        userData.grade = item.value
                        this.setState({ userData })
                    }}
                />
                {this.state.isLoading && <Loading />}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    avatar_view: {
        paddingHorizontal: 15,
        paddingVertical: 10,
        backgroundColor: "#fff",
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    input_txt: {
        flex: 1,
        textAlign: 'right',
        fontSize: 14,
        color: "#333"
    },
    input_rows: {
        height: 55,
        paddingHorizontal: 15,
        flexDirection: "row",
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#F7F7F7",
    },
    submit_btn: {
        height: 45,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#F1B603",
        borderRadius: 7.5
    }
})